import { type NextRequest, NextResponse } from "next/server"
import { mockDb } from "@/lib/mock-database"

export async function POST(request: NextRequest) {
  try {
    const { roomId, userId, message } = await request.json()

    if (!roomId || !userId || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (typeof message !== "string" || message.trim().length === 0) {
      return NextResponse.json({ error: "Message must be a non-empty string" }, { status: 400 })
    }

    const room = await mockDb.getRoomById(roomId)
    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 })
    }

    const user = await mockDb.getUser(userId)
    if (!user || user.roomId !== roomId) {
      return NextResponse.json({ error: "User not found or not in this room" }, { status: 404 })
    }

    const newMessage = await mockDb.addMessage(roomId, userId, message.trim())

    return NextResponse.json({
      id: newMessage.id,
      text: newMessage.text,
      userId: newMessage.userId,
      userAlias: newMessage.userAlias,
      type: newMessage.type,
      timestamp: newMessage.timestamp,
    })
  } catch (error) {
    console.error("Error sending message:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
