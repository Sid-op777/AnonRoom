import { type NextRequest, NextResponse } from "next/server"
import { mockDb } from "@/lib/mock-database"

export async function POST(request: NextRequest) {
  try {
    const { roomIdentifier, password, alias, joinMethod } = await request.json()

    if (!roomIdentifier || typeof roomIdentifier !== "string") {
      return NextResponse.json({ error: "Room identifier is required" }, { status: 400 })
    }

    let room
    if (joinMethod === "id") {
      room = await mockDb.getRoomById(roomIdentifier)
    } else {
      room = await mockDb.getRoomByName(roomIdentifier)
    }

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 })
    }

    // Check password for private rooms
    if (room.isPrivate && room.password !== password) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 })
    }

    // Create user
    const user = await mockDb.createUser(room.id, alias)

    // Add system message
    const joinMessage = alias ? `${alias} (${user.id}) joined the room` : `${user.id} joined the room`
    await mockDb.addSystemMessage(room.id, joinMessage)

    return NextResponse.json({
      roomId: room.id,
      roomName: room.name,
      userId: user.id,
      userAlias: user.alias,
    })
  } catch (error) {
    console.error("Error joining room:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
