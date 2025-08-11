"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Github, Send, Search, Copy, Check, Upload, Camera } from "lucide-react"
import { RoomNameInput } from "@/components/room-name-input"
import type { Message } from "@/types/room"
import { ImageMessage } from "@/components/image-message"
import { CameraModal } from "@/components/camera-modal"

// Mock data and functions
const mockRooms = [
  { name: "john_math", hasPassword: true },
  { name: "john_english", hasPassword: false },
  { name: "study_group", hasPassword: true },
  { name: "general_chat", hasPassword: false },
]

const mockMessages = [
  { id: 1, text: "You joined the room.", type: "system", timestamp: "10:30 AM" },
  { id: 2, text: "Hello everyone!", type: "received", timestamp: "10:31 AM" },
  { id: 3, text: "Hi there! Welcome to the room.", type: "sent", timestamp: "10:32 AM" },
  { id: 4, text: "Someone sent an image.", type: "system", timestamp: "10:33 AM" },
]

export default function AnonRoom() {
  const [currentView, setCurrentView] = useState<"home" | "chat">("home")
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showJoinModal, setShowJoinModal] = useState(false)

  // Room creation states
  const [roomName, setRoomName] = useState("")
  const [roomPassword, setRoomPassword] = useState("")
  const [isRoomNameAvailable, setIsRoomNameAvailable] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [createdRoomId, setCreatedRoomId] = useState("")
  const [showRoomCreated, setShowRoomCreated] = useState(false)

  // Room joining states
  const [joinMethod, setJoinMethod] = useState<"name" | "id">("name")
  const [searchQuery, setSearchQuery] = useState("")
  const [roomIdInput, setRoomIdInput] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [selectedRoom, setSelectedRoom] = useState<any>(null)
  const [joinPassword, setJoinPassword] = useState("")
  const [userAlias, setUserAlias] = useState("")
  const [isJoining, setIsJoining] = useState(false)

  // Current session states
  const [currentRoomId, setCurrentRoomId] = useState("")
  const [currentRoomName, setCurrentRoomName] = useState("")
  const [currentUserId, setCurrentUserId] = useState("")
  const [currentUserAlias, setCurrentUserAlias] = useState("")

  // Chat states
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isSending, setIsSending] = useState(false)

  // Copy functionality
  const [copiedRoomId, setCopiedRoomId] = useState(false)

  // Camera modal state
  const [showCameraModal, setShowCameraModal] = useState(false)

  const handleCreateRoom = async () => {
    if (!roomName.trim() || !isRoomNameAvailable) return

    setIsCreating(true)
    try {
      const response = await fetch("/api/rooms/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: roomName,
          password: roomPassword || undefined,
          creatorAlias: userAlias || undefined, // Add creator alias support
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error)
      }

      // Automatically set current session (creator joins the room)
      setCurrentRoomId(data.roomId)
      setCurrentRoomName(data.roomName)
      setCurrentUserId(data.userId)
      setCurrentUserAlias(data.userAlias)

      // Load initial messages
      await loadMessages(data.roomId)

      // Switch to chat view
      setCurrentView("chat")
      setShowCreateModal(false)

      // Reset form
      setRoomName("")
      setRoomPassword("")
      setUserAlias("")
    } catch (error) {
      console.error("Error creating room:", error)
      alert("Failed to create room. Please try again.")
    } finally {
      setIsCreating(false)
    }
  }

  const handleSearchRooms = async () => {
    if (!searchQuery.trim()) return

    try {
      const response = await fetch("/api/rooms/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery }),
      })

      const data = await response.json()
      setSearchResults(data.rooms || [])
    } catch (error) {
      console.error("Error searching rooms:", error)
    }
  }

  const handleJoinRoom = async (room?: any) => {
    const roomIdentifier = joinMethod === "id" ? roomIdInput : room?.name || selectedRoom?.name

    if (!roomIdentifier) return

    setIsJoining(true)
    try {
      const response = await fetch("/api/rooms/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomIdentifier,
          password: joinPassword || undefined,
          alias: userAlias || undefined,
          joinMethod,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error)
      }

      // Set current session
      setCurrentRoomId(data.roomId)
      setCurrentRoomName(data.roomName)
      setCurrentUserId(data.userId)
      setCurrentUserAlias(data.userAlias)

      // Load messages
      await loadMessages(data.roomId)

      // Switch to chat view
      setCurrentView("chat")
      setShowJoinModal(false)

      // Reset form
      setSearchQuery("")
      setRoomIdInput("")
      setJoinPassword("")
      setUserAlias("")
      setSearchResults([])
      setSelectedRoom(null)
    } catch (error) {
      console.error("Error joining room:", error)
      alert(error instanceof Error ? error.message : "Failed to join room")
    } finally {
      setIsJoining(false)
    }
  }

  const loadMessages = async (roomId: string) => {
    try {
      const response = await fetch(`/api/messages/${roomId}`)
      const data = await response.json()
      setMessages(data.messages || [])
    } catch (error) {
      console.error("Error loading messages:", error)
    }
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !currentRoomId || !currentUserId || isSending) return

    const messageText = newMessage.trim()
    setNewMessage("")
    setIsSending(true)

    try {
      const response = await fetch("/api/messages/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: currentRoomId,
          userId: currentUserId,
          message: messageText,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to send message")
      }

      const data = await response.json()

      // Add message to local state
      const newMsg = {
        id: data.id,
        roomId: currentRoomId,
        userId: data.userId,
        userAlias: data.userAlias,
        text: data.text,
        type: data.type,
        timestamp: new Date(data.timestamp),
      }
      setMessages((prev) => [...prev, newMsg])
    } catch (error) {
      console.error("Error sending message:", error)
      alert(error instanceof Error ? error.message : "Failed to send message")
      // Restore the message if sending failed
      setNewMessage(messageText)
    } finally {
      setIsSending(false)
    }
  }

  const copyRoomId = async () => {
    try {
      await navigator.clipboard.writeText(createdRoomId)
      setCopiedRoomId(true)
      setTimeout(() => setCopiedRoomId(false), 2000)
    } catch (error) {
      console.error("Failed to copy room ID:", error)
    }
  }

  const formatMessageSender = (message: Message) => {
    if (message.type === "system") return ""
    if (message.userAlias) {
      return `${message.userAlias} (${message.userId})`
    }
    return message.userId
  }

  const formatTimestamp = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const handleImageUpload = async (file: File) => {
    if (!file || !currentRoomId || !currentUserId) return

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB")
      return
    }

    setIsSending(true)

    try {
      // Upload the image
      const formData = new FormData()
      formData.append("file", file)
      formData.append("roomId", currentRoomId)
      formData.append("userId", currentUserId)

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json()
        throw new Error(errorData.error || "Failed to upload image")
      }

      const uploadData = await uploadResponse.json()

      // Send image message
      const messageResponse = await fetch("/api/messages/send-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: currentRoomId,
          userId: currentUserId,
          imageUrl: uploadData.imageUrl,
          filename: uploadData.filename,
        }),
      })

      if (!messageResponse.ok) {
        const errorData = await messageResponse.json()
        throw new Error(errorData.error || "Failed to send image message")
      }

      const messageData = await messageResponse.json()

      // Add image message to local state
      const newMsg = {
        id: messageData.id,
        roomId: currentRoomId,
        userId: messageData.userId,
        userAlias: messageData.userAlias,
        text: messageData.text,
        type: messageData.type,
        imageUrl: messageData.imageUrl,
        imageFilename: messageData.imageFilename,
        timestamp: new Date(messageData.timestamp),
      }
      setMessages((prev) => [...prev, newMsg])
    } catch (error) {
      console.error("Error uploading image:", error)
      alert(error instanceof Error ? error.message : "Failed to upload image")
    } finally {
      setIsSending(false)
    }
  }

  const handleFileInputChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      await handleImageUpload(file)
      // Reset file input
      event.target.value = ""
    }
  }

  if (currentView === "chat") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Chat Header */}
        <header className="bg-white border-b border-gray-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">{currentRoomName}</h1>
              <p className="text-sm text-gray-500">
                Room ID: {currentRoomId} • You:{" "}
                {currentUserAlias ? `${currentUserAlias} (${currentUserId})` : currentUserId}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setCurrentView("home")}>
              Leave Room
            </Button>
          </div>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.userId === currentUserId ? "justify-end" : "justify-start"}`}
            >
              {message.type === "image" ? (
                <ImageMessage
                  imageUrl={message.imageUrl!}
                  filename={message.imageFilename!}
                  timestamp={formatTimestamp(message.timestamp)}
                  sender={formatMessageSender(message)}
                  isOwn={message.userId === currentUserId}
                />
              ) : (
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.userId === currentUserId
                      ? "bg-blue-500 text-white"
                      : message.type === "system"
                        ? "bg-gray-200 text-gray-600 text-sm"
                        : "bg-white border border-gray-200 text-gray-900"
                  }`}
                >
                  {message.type === "user" && message.userId !== currentUserId && (
                    <p className="text-xs font-medium mb-1 opacity-70">{formatMessageSender(message)}</p>
                  )}
                  <p>{message.text}</p>
                  <p className={`text-xs mt-1 ${message.userId === currentUserId ? "text-blue-100" : "text-gray-500"}`}>
                    {formatTimestamp(message.timestamp)}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Message Input */}
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="flex items-center space-x-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1"
              onKeyPress={(e) => e.key === "Enter" && !isSending && handleSendMessage()}
              disabled={isSending}
            />
            <input
              type="file"
              accept="image/*"
              onChange={handleFileInputChange}
              className="hidden"
              id="image-upload"
              disabled={isSending}
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => document.getElementById("image-upload")?.click()}
              disabled={isSending}
              title="Upload from gallery"
            >
              <Upload className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setShowCameraModal(true)}
              disabled={isSending}
              title="Take photo"
            >
              <Camera className="h-4 w-4" />
            </Button>
            <Button onClick={handleSendMessage} size="icon" disabled={!newMessage.trim() || isSending}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Camera Modal */}
        <CameraModal isOpen={showCameraModal} onClose={() => setShowCameraModal(false)} onCapture={handleImageUpload} />

        {/* Footer */}
        <footer className="bg-gray-100 px-4 py-2 text-center">
          <p className="text-xs text-gray-600">Built for educational use. All messages are anonymous and temporary.</p>
        </footer>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">AnonRoom</h1>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-700"
            >
              <Github className="h-6 w-6" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Area */}
      <main className="max-w-md mx-auto px-4 py-16">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome to AnonRoom</h2>
          <p className="text-gray-600">Create or join anonymous chat rooms</p>
        </div>

        <div className="space-y-4">
          <Button className="w-full py-6 text-lg" onClick={() => setShowCreateModal(true)}>
            Create Room
          </Button>
          <Button
            variant="outline"
            className="w-full py-6 text-lg bg-transparent"
            onClick={() => setShowJoinModal(true)}
          >
            Join Room
          </Button>
        </div>
      </main>

      {/* Create Room Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Room</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Room Name</label>
              <RoomNameInput value={roomName} onChange={setRoomName} onAvailabilityChange={setIsRoomNameAvailable} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Password (Optional)</label>
              <Input
                type="password"
                value={roomPassword}
                onChange={(e) => setRoomPassword(e.target.value)}
                placeholder="Leave empty for public room"
              />
              <p className="text-xs text-gray-500 mt-1">
                {roomPassword ? "Private room - password required to join" : "Public room - anyone can join"}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Your Display Name (Optional)</label>
              <Input
                value={userAlias}
                onChange={(e) => setUserAlias(e.target.value)}
                placeholder="How others will see you"
              />
              <p className="text-xs text-gray-500 mt-1">Leave empty to show only your User ID</p>
            </div>
            <Button
              className="w-full"
              onClick={handleCreateRoom}
              disabled={!roomName.trim() || !isRoomNameAvailable || isCreating}
            >
              {isCreating ? "Creating..." : "Create Room"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Room Created Success Modal */}
      <Dialog open={showRoomCreated} onOpenChange={setShowRoomCreated}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Room Created Successfully!</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-800 mb-2">Your room is ready!</p>
              <div className="space-y-2">
                <div>
                  <span className="text-xs font-medium text-green-700">Room Name:</span>
                  <p className="font-mono text-sm">{roomName}</p>
                </div>
                <div>
                  <span className="text-xs font-medium text-green-700">Room ID:</span>
                  <div className="flex items-center gap-2">
                    <p className="font-mono text-sm">{createdRoomId}</p>
                    <Button size="sm" variant="outline" onClick={copyRoomId} className="h-6 px-2 bg-transparent">
                      {copiedRoomId ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              Share the room name or Room ID with friends. They can join using either method.
            </p>
            <Button
              className="w-full"
              onClick={() => {
                setShowRoomCreated(false)
                setRoomName("")
                setRoomPassword("")
                setCreatedRoomId("")
              }}
            >
              Got it!
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Join Room Modal */}
      <Dialog open={showJoinModal} onOpenChange={setShowJoinModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Join Room</DialogTitle>
          </DialogHeader>

          <Tabs value={joinMethod} onValueChange={(value) => setJoinMethod(value as "name" | "id")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="name">By Name</TabsTrigger>
              <TabsTrigger value="id">By Room ID</TabsTrigger>
            </TabsList>

            <TabsContent value="name" className="space-y-4">
              <div className="flex space-x-2">
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search public rooms..."
                  className="flex-1"
                />
                <Button onClick={handleSearchRooms} size="icon">
                  <Search className="h-4 w-4" />
                </Button>
              </div>

              {searchResults.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-700">Available Rooms:</h4>
                  {searchResults.map((room) => (
                    <Card key={room.id} className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{room.name}</span>
                          {room.isPrivate && (
                            <Badge variant="secondary" className="text-xs">
                              Private
                            </Badge>
                          )}
                        </div>
                        <Button
                          size="sm"
                          onClick={() => {
                            if (room.isPrivate) {
                              setSelectedRoom(room)
                            } else {
                              handleJoinRoom(room)
                            }
                          }}
                          disabled={isJoining}
                        >
                          Join
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="id" className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Room ID</label>
                <Input
                  value={roomIdInput}
                  onChange={(e) => setRoomIdInput(e.target.value)}
                  placeholder="Enter 8-character room ID"
                  maxLength={8}
                />
              </div>
            </TabsContent>
          </Tabs>

          {/* Common fields */}
          <div className="space-y-4">
            {(selectedRoom?.isPrivate || (joinMethod === "id" && roomIdInput)) && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Password</label>
                <Input
                  type="password"
                  value={joinPassword}
                  onChange={(e) => setJoinPassword(e.target.value)}
                  placeholder="Enter room password"
                />
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Display Name (Optional)</label>
              <Input
                value={userAlias}
                onChange={(e) => setUserAlias(e.target.value)}
                placeholder="How others will see you"
              />
              <p className="text-xs text-gray-500 mt-1">Leave empty to show only your User ID</p>
            </div>

            {((joinMethod === "name" && selectedRoom) || (joinMethod === "id" && roomIdInput)) && (
              <Button className="w-full" onClick={() => handleJoinRoom()} disabled={isJoining}>
                {isJoining ? "Joining..." : "Join Room"}
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-2">
        <p className="text-center text-xs text-gray-600">
          Built for educational use. All messages are anonymous and temporary.
        </p>
      </footer>
    </div>
  )
}
