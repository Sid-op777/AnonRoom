import type { Room, User, Message } from "@/types/room"
import { generateId, normalizeRoomName } from "@/utils/id-generator"

// Mock in-memory database
class MockDatabase {
  private rooms: Map<string, Room> = new Map()
  private users: Map<string, User> = new Map()
  private messages: Map<string, Message[]> = new Map()
  private roomNameIndex: Map<string, string> = new Map() // normalized name -> room ID

  // Room operations
  async checkRoomNameAvailability(name: string): Promise<{ available: boolean; suggestion?: string }> {
    const normalized = normalizeRoomName(name)
    const exists = this.roomNameIndex.has(normalized)

    if (!exists) {
      return { available: true }
    }

    // Generate suggestion
    let counter = 1
    let suggestion = `${name}${counter}`
    while (this.roomNameIndex.has(normalizeRoomName(suggestion))) {
      counter++
      suggestion = `${name}${counter}`
    }

    return { available: false, suggestion }
  }

  async createRoom(name: string, password?: string, creatorUserId?: string): Promise<Room> {
    const normalized = normalizeRoomName(name)

    if (this.roomNameIndex.has(normalized)) {
      throw new Error("Room name already exists")
    }

    const roomId = generateId()
    const room: Room = {
      id: roomId,
      name,
      normalizedName: normalized,
      isPrivate: !!password,
      password,
      createdAt: new Date(),
      createdBy: creatorUserId || generateId(),
    }

    this.rooms.set(roomId, room)
    this.roomNameIndex.set(normalized, roomId)
    this.messages.set(roomId, [])

    return room
  }

  async getRoomByName(name: string): Promise<Room | null> {
    const normalized = normalizeRoomName(name)
    const roomId = this.roomNameIndex.get(normalized)
    return roomId ? this.rooms.get(roomId) || null : null
  }

  async getRoomById(roomId: string): Promise<Room | null> {
    return this.rooms.get(roomId) || null
  }

  async searchPublicRooms(query: string): Promise<Room[]> {
    const normalizedQuery = normalizeRoomName(query)
    const results: Room[] = []

    for (const room of this.rooms.values()) {
      if (!room.isPrivate && room.normalizedName.includes(normalizedQuery)) {
        results.push(room)
      }
    }

    return results.slice(0, 10) // Limit results
  }

  // User operations
  async createUser(roomId: string, alias?: string): Promise<User> {
    const userId = generateId()
    const user: User = {
      id: userId,
      alias,
      roomId,
      joinedAt: new Date(),
    }

    this.users.set(userId, user)
    return user
  }

  async getUser(userId: string): Promise<User | null> {
    return this.users.get(userId) || null
  }

  // Message operations
  async addMessage(roomId: string, userId: string, text: string): Promise<Message> {
    const user = await this.getUser(userId)
    const message: Message = {
      id: generateId(),
      roomId,
      userId,
      userAlias: user?.alias,
      text,
      type: "user",
      timestamp: new Date(),
    }

    const roomMessages = this.messages.get(roomId) || []
    roomMessages.push(message)
    this.messages.set(roomId, roomMessages)

    return message
  }

  async addSystemMessage(roomId: string, text: string): Promise<Message> {
    const message: Message = {
      id: generateId(),
      roomId,
      userId: "system",
      text,
      type: "system",
      timestamp: new Date(),
    }

    const roomMessages = this.messages.get(roomId) || []
    roomMessages.push(message)
    this.messages.set(roomId, roomMessages)

    return message
  }

  async getRoomMessages(roomId: string): Promise<Message[]> {
    return this.messages.get(roomId) || []
  }

  // Image message operations
  async addImageMessage(roomId: string, userId: string, imageUrl: string, filename: string): Promise<Message> {
    const user = await this.getUser(userId)
    const message: Message = {
      id: generateId(),
      roomId,
      userId,
      userAlias: user?.alias,
      text: `Shared an image: ${filename}`,
      type: "image",
      imageUrl,
      imageFilename: filename,
      timestamp: new Date(),
    }

    const roomMessages = this.messages.get(roomId) || []
    roomMessages.push(message)
    this.messages.set(roomId, roomMessages)

    return message
  }
}

export const mockDb = new MockDatabase()

// Initialize with some sample data
mockDb.createRoom("general_chat", undefined, "admin001")
mockDb.createRoom("study_group", "password123", "admin001")
mockDb.createRoom("john_math", "secret", "admin001")
