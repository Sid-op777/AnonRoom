"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Loader2 } from "lucide-react"

interface RoomNameInputProps {
  value: string
  onChange: (value: string) => void
  onAvailabilityChange: (available: boolean) => void
}

export function RoomNameInput({ value, onChange, onAvailabilityChange }: RoomNameInputProps) {
  const [isChecking, setIsChecking] = useState(false)
  const [availability, setAvailability] = useState<{ available: boolean; suggestion?: string } | null>(null)
  const [error, setError] = useState<string>("")

  useEffect(() => {
    const checkAvailability = async () => {
      if (!value || value.length < 3) {
        setAvailability(null)
        setError("")
        onAvailabilityChange(false)
        return
      }

      setIsChecking(true)
      setError("")

      try {
        const response = await fetch("/api/rooms/check-availability", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: value }),
        })

        const data = await response.json()

        if (!response.ok) {
          setError(data.error)
          setAvailability(null)
          onAvailabilityChange(false)
        } else {
          setAvailability(data)
          onAvailabilityChange(data.available)
        }
      } catch (error) {
        setError("Failed to check availability")
        setAvailability(null)
        onAvailabilityChange(false)
      } finally {
        setIsChecking(false)
      }
    }

    const timeoutId = setTimeout(checkAvailability, 500)
    return () => clearTimeout(timeoutId)
  }, [value, onAvailabilityChange])

  return (
    <div className="space-y-2">
      <div className="relative">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g., john_math"
          className={`pr-10 ${
            error
              ? "border-red-500"
              : availability?.available
                ? "border-green-500"
                : availability && !availability.available
                  ? "border-red-500"
                  : ""
          }`}
        />
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          {isChecking && <Loader2 className="h-4 w-4 animate-spin text-gray-400" />}
          {!isChecking && availability?.available && <CheckCircle className="h-4 w-4 text-green-500" />}
          {!isChecking && availability && !availability.available && <XCircle className="h-4 w-4 text-red-500" />}
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {availability && !availability.available && availability.suggestion && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Try:</span>
          <Badge
            variant="outline"
            className="cursor-pointer hover:bg-gray-100"
            onClick={() => onChange(availability.suggestion!)}
          >
            {availability.suggestion}
          </Badge>
        </div>
      )}

      {availability?.available && <p className="text-sm text-green-600">✓ Room name is available</p>}
    </div>
  )
}
