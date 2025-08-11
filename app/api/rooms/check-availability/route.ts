import { type NextRequest, NextResponse } from "next/server"
import { mockDb } from "@/lib/mock-database"
import { isValidRoomName } from "@/utils/id-generator"

export async function POST(request: NextRequest) {
  try {
    const { name } = await request.json()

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

    const availability = await mockDb.checkRoomNameAvailability(name)
    return NextResponse.json(availability)
  } catch (error) {
    console.error("Error checking room availability:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
