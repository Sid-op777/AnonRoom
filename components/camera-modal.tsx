"use client"

import React from "react"

import { useState, useRef, useCallback } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Camera, X, RotateCcw, Check } from "lucide-react"

interface CameraModalProps {
  isOpen: boolean
  onClose: () => void
  onCapture: (file: File) => void
}

export function CameraModal({ isOpen, onClose, onCapture }: CameraModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [isStreaming, setIsStreaming] = useState(false)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment")
  const [error, setError] = useState<string>("")

  const startCamera = useCallback(async () => {
    try {
      setError("")

      // Stop existing stream if any
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }

      const constraints = {
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
        setIsStreaming(true)
      }
    } catch (err) {
      console.error("Error accessing camera:", err)
      if (err instanceof Error) {
        if (err.name === "NotAllowedError") {
          setError("Camera access denied. Please allow camera permissions and try again.")
        } else if (err.name === "NotFoundError") {
          setError("No camera found on this device.")
        } else if (err.name === "NotSupportedError") {
          setError("Camera not supported on this device.")
        } else {
          setError("Failed to access camera. Please try again.")
        }
      } else {
        setError("Failed to access camera. Please try again.")
      }
    }
  }, [facingMode])

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setIsStreaming(false)
  }, [])

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext("2d")

    if (!context) return

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    // Draw the video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height)

    // Get the image data
    const imageDataUrl = canvas.toDataURL("image/jpeg", 0.8)
    setCapturedImage(imageDataUrl)

    // Stop the camera stream
    stopCamera()
  }, [stopCamera])

  const retakePhoto = useCallback(() => {
    setCapturedImage(null)
    startCamera()
  }, [startCamera])

  const confirmPhoto = useCallback(() => {
    if (!capturedImage || !canvasRef.current) return

    // Convert canvas to blob and create file
    canvasRef.current.toBlob(
      (blob) => {
        if (blob) {
          const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
          const file = new File([blob], `camera-photo-${timestamp}.jpg`, {
            type: "image/jpeg",
            lastModified: Date.now(),
          })
          onCapture(file)
          handleClose()
        }
      },
      "image/jpeg",
      0.8,
    )
  }, [capturedImage, onCapture])

  const switchCamera = useCallback(() => {
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"))
  }, [])

  const handleClose = useCallback(() => {
    stopCamera()
    setCapturedImage(null)
    setError("")
    onClose()
  }, [stopCamera, onClose])

  // Start camera when modal opens
  React.useEffect(() => {
    if (isOpen && !capturedImage) {
      startCamera()
    }

    return () => {
      if (!isOpen) {
        stopCamera()
      }
    }
  }, [isOpen, capturedImage, startCamera, stopCamera])

  // Update camera when facing mode changes
  React.useEffect(() => {
    if (isStreaming && !capturedImage) {
      startCamera()
    }
  }, [facingMode, isStreaming, capturedImage, startCamera])

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg p-0">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Take Photo
          </DialogTitle>
        </DialogHeader>

        <div className="relative bg-black">
          {error ? (
            <div className="aspect-video flex items-center justify-center p-8">
              <div className="text-center text-white">
                <Camera className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm mb-4">{error}</p>
                <Button variant="outline" onClick={startCamera} className="bg-white text-black">
                  Try Again
                </Button>
              </div>
            </div>
          ) : capturedImage ? (
            <div className="aspect-video relative">
              <img
                src={capturedImage || "/placeholder.svg"}
                alt="Captured photo"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="aspect-video relative">
              <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />

              {/* Camera controls overlay */}
              {isStreaming && (
                <div className="absolute inset-0 flex items-end justify-center pb-6">
                  <div className="flex items-center gap-4">
                    {/* Switch camera button */}
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={switchCamera}
                      className="bg-black/50 border-white/30 text-white hover:bg-black/70"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </Button>

                    {/* Capture button */}
                    <Button
                      size="icon"
                      onClick={capturePhoto}
                      className="w-16 h-16 rounded-full bg-white text-black hover:bg-gray-200"
                    >
                      <div className="w-12 h-12 rounded-full border-2 border-black" />
                    </Button>

                    {/* Close button */}
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleClose}
                      className="bg-black/50 border-white/30 text-white hover:bg-black/70"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Hidden canvas for photo capture */}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Action buttons for captured photo */}
        {capturedImage && (
          <div className="p-4 flex gap-2">
            <Button variant="outline" onClick={retakePhoto} className="flex-1 bg-transparent">
              Retake
            </Button>
            <Button onClick={confirmPhoto} className="flex-1">
              <Check className="h-4 w-4 mr-2" />
              Use Photo
            </Button>
          </div>
        )}

        {/* Loading state */}
        {!error && !capturedImage && !isStreaming && (
          <div className="aspect-video flex items-center justify-center">
            <div className="text-center">
              <Camera className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm text-gray-500">Starting camera...</p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
