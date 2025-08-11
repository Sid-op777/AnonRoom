import { type NextRequest, NextResponse } from "next/server"
import { mockDb } from "@/lib/mock-database"

export async function POST(request: NextRequest) {
  try {
    const { query } = await request.json()

    if (!query || typeof query !== "string") {
      return NextResponse.json({ error: "Search query is required" }, { status: 400 })
    }

    const rooms = await mockDb.searchPublicRooms(query)

    return NextResponse.json({
      rooms: rooms.map((room) => ({
        id: room.id,
        name: room.name,
        isPrivate: room.isPrivate,
      })),
    })
  } catch (error) {
    console.error("Error searching rooms:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
