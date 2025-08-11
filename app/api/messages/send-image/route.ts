import { type NextRequest, NextResponse } from "next/server"
import { mockDb } from "@/lib/mock-database"

export async function POST(request: NextRequest) {
  try {
    const { roomId, userId, imageUrl, filename } = await request.json()

    if (!roomId || !userId || !imageUrl || !filename) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const room = await mockDb.getRoomById(roomId)
    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 })
    }

    const user = await mockDb.getUser(userId)
    if (!user || user.roomId !== roomId) {
      return NextResponse.json({ error: "User not found or not in this room" }, { status: 404 })
    }

    const newMessage = await mockDb.addImageMessage(roomId, userId, imageUrl, filename)

    return NextResponse.json({
      id: newMessage.id,
      text: newMessage.text,
      userId: newMessage.userId,
      userAlias: newMessage.userAlias,
      type: newMessage.type,
      imageUrl: newMessage.imageUrl,
      imageFilename: newMessage.imageFilename,
      timestamp: newMessage.timestamp,
    })
  } catch (error) {
    console.error("Error sending image message:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
