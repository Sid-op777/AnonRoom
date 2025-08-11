export interface Room {
  id: string // 8-character Room ID
  name: string // Original case room name
  normalizedName: string // Lowercase for uniqueness check
  isPrivate: boolean
  password?: string
  createdAt: Date
  createdBy: string // User ID who created the room
}

export interface User {
  id: string // 8-character User ID
  alias?: string // Optional display name
  roomId: string
  joinedAt: Date
}

export interface Message {
  id: string
  roomId: string
  userId: string
  userAlias?: string
  text: string
  type: "user" | "system" | "image"
  imageUrl?: string
  imageFilename?: string
  timestamp: Date
}

export interface RoomAvailability {
  available: boolean
  suggestion?: string
}
