import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatUserName, defenseExamResult, SEMESTERS } from "@/lib/utils";
import { buildGraduationMemoDocx } from "@/lib/coverMemoDoc";
import { DOCX_MIME } from "@/lib/financeDoc";
import { THESIS_STEP } from "@/lib/workflowSteps";
import { stepNumbering } from "@/lib/stepNumbering";
import { getDepartmentChairUser } from "@/lib/systemSettings";

/**
 * POST { gpax, semester, academicYear } — ADMIN generates a THESIS_DEFENSE's บันทึกข้อความขอเสนอ
 * รายชื่อผู้สำเร็จการศึกษา (.docx) and downloads it. GPAX, ภาคการศึกษา and ปีการศึกษา aren't stored
 * anywhere, so the ADMIN types them (GPAX from the CR60 in the student's graduation documents).
 * Nothing is stored: the ADMIN removes the yellow highlight, converts it to PDF and uploads that as
 * GRADUATION_MEMO on the same step, which the department chair then signs at the next step. Only
 * while THESIS_STEP.ADMIN_GRAD_MEMO is current.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Roles from the DB, not the JWT — same reasoning as PATCH /api/submissions/[id]
  const dbUser = await prisma.user.findUnique({ where: { id: session.user.id }, select: { roles: true } });
  if (!dbUser) return NextResponse.json({ error: "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่" }, { status: 401 });
  if (!(dbUser.roles as string[]).includes("ADMIN"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const gpax = typeof body.gpax === "string" ? body.gpax.trim() : "";
  const semester = typeof body.semester === "string" ? body.semester.trim() : "";
  const academicYear = typeof body.academicYear === "string" ? body.academicYear.trim() : "";
  if (!/^[0-4]\.\d{2}$/.test(gpax) || Number(gpax) > 4)
    return NextResponse.json({ error: "กรุณากรอกแต้มเฉลี่ยสะสม (GPAX) เป็นตัวเลขทศนิยม 2 ตำแหน่ง เช่น 3.25" }, { status: 400 });
  if (!(SEMESTERS as readonly string[]).includes(semester))
    return NextResponse.json({ error: "กรุณาเลือกภาคการศึกษา" }, { status: 400 });
  if (!/^25\d{2}$/.test(academicYear))
    return NextResponse.json({ error: "กรุณากรอกปีการศึกษาเป็นปี พ.ศ. 4 หลัก เช่น 2568" }, { status: 400 });

  const { id } = await params;
  const sub = await prisma.submission.findUnique({
    where: { id },
    include: {
      student: { select: { title: true, name: true, studentId: true } },
      advisor: { select: { title: true, name: true } },
      workflowSteps: { select: { stepOrder: true, status: true, notes: true }, orderBy: { stepOrder: "asc" } },
    },
  });
  if (!sub) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (sub.submissionType !== "THESIS_DEFENSE")
    return NextResponse.json({ error: "ไม่รองรับคำร้องประเภทนี้" }, { status: 400 });
  if (sub.cancelRequested)
    return NextResponse.json({ error: "คำร้องนี้มีคำขอยกเลิกที่รอการอนุมัติ" }, { status: 400 });
  const current = sub.workflowSteps.find((s) => s.status === "PENDING");
  if (sub.status !== "IN_PROGRESS" || current?.stepOrder !== THESIS_STEP.ADMIN_GRAD_MEMO)
    return NextResponse.json({ error: `สร้างบันทึกข้อความได้เฉพาะขั้นตอนที่ ${stepNumbering(sub.workflowSteps, sub.submissionType).label(THESIS_STEP.ADMIN_GRAD_MEMO)}` }, { status: 400 });

  const studentCode = sub.studentCode ?? sub.student.studentId ?? "";
  let buffer: Buffer;
  try {
    buffer = await buildGraduationMemoDocx({
      studentName: sub.studentFullName ?? formatUserName(sub.student),
      studentCode,
      program: sub.program,
      semester,
      academicYear,
      gpax,
      examResult: defenseExamResult(sub.workflowSteps),
      advisor: sub.advisor,
      chair: await getDepartmentChairUser(),
      date: new Date(),
    });
  } catch (e) {
    console.error("[graduation-memo/generate]", e);
    return NextResponse.json({ error: "สร้างบันทึกข้อความไม่สำเร็จ" }, { status: 500 });
  }

  const fileName = studentCode ? `บันทึกขอเสนอรายชื่อผู้สำเร็จ_${studentCode}.docx` : "บันทึกขอเสนอรายชื่อผู้สำเร็จ.docx";
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": DOCX_MIME,
      "Content-Disposition": `attachment; filename="graduation-memo.docx"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      "Cache-Control": "no-store",
    },
  });
}
