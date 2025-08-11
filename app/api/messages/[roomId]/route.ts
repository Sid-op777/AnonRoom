import { type NextRequest, NextResponse } from "next/server"
import { mockDb } from "@/lib/mock-database"

export async function GET(request: NextRequest, { params }: { params: { roomId: string } }) {
  try {
    const { roomId } = params

    const room = await mockDb.getRoomById(roomId)
    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 })
    }

    const messages = await mockDb.getRoomMessages(roomId)

    return NextResponse.json({
      messages: messages.map((msg) => ({
        id: msg.id,
        text: msg.text,
        userId: msg.userId,
        userAlias: msg.userAlias,
        type: msg.type,
        timestamp: msg.timestamp,
      })),
    })
  } catch (error) {
    console.error("Error fetching messages:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
