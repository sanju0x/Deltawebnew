import { readJsonObject } from "@/lib/request-json.js";
import { adminWriteError } from "@/lib/admin-access";
import { NextRequest, NextResponse } from "next/server";
import { isDocumentId } from "@/lib/mongo";
import { getDb } from "@/lib/mongo";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await adminWriteError(request);
  if (denied) return denied;
  try {
    const { id } = await params;
    if (!isDocumentId(id)) return NextResponse.json({ error: "Invalid report ID" }, { status: 400 });
    const body = await readJsonObject(request, 4096);
    if (body instanceof Response) return body;
    if (typeof body?.status !== "string" || !["open", "in_progress", "resolved", "closed"].includes(body.status)) {
      return NextResponse.json({ error: "Invalid report status" }, { status: 400 });
    }
    const db = await getDb();
    const result = await db.collection("bug_reports").updateOne(
      { _id: id },
      { $set: { status: body.status, updated_at: new Date().toISOString() } }
    );
    if (!result.matchedCount) return NextResponse.json({ error: "Report not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to update report" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await adminWriteError(request);
  if (denied) return denied;
  try {
    const { id } = await params;
    if (!isDocumentId(id)) return NextResponse.json({ error: "Invalid report ID" }, { status: 400 });
    const db = await getDb();
    const result = await db.collection("bug_reports").deleteOne({ _id: id });
    if (!result.deletedCount) return NextResponse.json({ error: "Report not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete report" }, { status: 500 });
  }
}
