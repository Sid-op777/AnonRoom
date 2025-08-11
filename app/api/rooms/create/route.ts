import { type NextRequest, NextResponse } from "next/server"
import { mockDb } from "@/lib/mock-database"
import { isValidRoomName } from "@/utils/id-generator"

export async function POST(request: NextRequest) {
  try {
    const { name, password, creatorAlias } = await request.json()

    if (!name || typeof name !== "string") {
      return NextResponse.json({ error: "Room name is required" }, { status: 400 })
    }

    if (!isValidRoomName(name)) {
      return NextResponse.json(
        {
          error: "Room name must be 3-30 characters and contain only letters, numbers, underscores, and hyphens",
        },
        { status: 400 },
      )
    }

    const room = await mockDb.createRoom(name, password)

    const creator = await mockDb.createUser(room.id, creatorAlias)

    await mockDb.addSystemMessage(room.id, "Room created successfully")

    const joinMessage = creatorAlias
      ? `${creatorAlias} (${creator.id}) created and joined the room`
      : `${creator.id} created and joined the room`
    await mockDb.addSystemMessage(room.id, joinMessage)

    return NextResponse.json({
      roomId: room.id,
      roomName: room.name,
      isPrivate: room.isPrivate,
      userId: creator.id,
      userAlias: creator.alias,
    })
  } catch (error) {
    if (error instanceof Error && error.message === "Room name already exists") {
      return NextResponse.json({ error: "Room name already exists" }, { status: 409 })
    }

    console.error("Error creating room:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
