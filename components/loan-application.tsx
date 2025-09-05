"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Mic, MicOff, ArrowLeft, Phone, MessageSquare, WifiOff, Loader2 } from "lucide-react"
import DocumentVerification from "./document-verification"
import { useOffline } from "./offline-sync-manager"

interface LoanFormData {
  name: string
  income: string
  purpose: string
  amount: string
  occupation: string
  address: string
}

interface DocumentData {
  type: "aadhaar" | "pan"
  number: string
  name: string
  dateOfBirth?: string
  address?: string
}

export default function LoanApplication({ onBack }: { onBack: () => void }) {
  const [currentStep, setCurrentStep] = useState<"voice" | "review" | "documents" | "sms-fallback">("voice")
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [formData, setFormData] = useState<LoanFormData>({
    name: "",
    income: "",
    purpose: "",
    amount: "",
    occupation: "",
    address: "",
  })
  const [documents, setDocuments] = useState<DocumentData[]>([])

  const { isOnline, addSyncItem } = useOffline()

  // Simulate recording timer
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isRecording])

  const handleStartRecording = () => {
    setIsRecording(true)
    setRecordingTime(0)
  }

  const handleStopRecording = () => {
    setIsRecording(false)
    setIsProcessing(true)

    // Add audio recording to sync queue if offline
    if (!isOnline) {
      addSyncItem({
        type: "audio",
        status: "pending",
        data: { recordingTime, timestamp: Date.now() },
        size: recordingTime * 1024, // Simulate file size
      })
    }

    // Simulate AI processing
    setTimeout(() => {
      const mockFormData = {
        name: "राम कुमार",
        income: "15000",
        purpose: "कृषि उपकरण खरीदना",
        amount: "50000",
        occupation: "किसान",
        address: "गांव - रामपुर, जिला - बरेली",
      }

      setFormData(mockFormData)

      // Add form data to sync queue if offline
      if (!isOnline) {
        addSyncItem({
          type: "form",
          status: "pending",
          data: mockFormData,
        })
      }

      setIsProcessing(false)
      setCurrentStep("review")
    }, 3000)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleFormSubmit = () => {
    setCurrentStep("documents")
  }

  const handleDocumentsComplete = (verifiedDocuments: DocumentData[]) => {
    setDocuments(verifiedDocuments)
    console.log("Application complete with decision:", { formData, documents: verifiedDocuments })
  }

  const SMSFallbackFlow = ({ onBack }: { onBack: () => void }) => {
    const [phoneNumber, setPhoneNumber] = useState("")
    const [isSubmitted, setIsSubmitted] = useState(false)

    const handleSubmit = () => {
      setIsSubmitted(true)
      // Simulate SMS sending
      setTimeout(() => {
        setIsSubmitted(false)
      }, 3000)
    }

    return (
      <div className="min-h-screen bg-background">
        <div className="bg-primary text-primary-foreground p-4">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="text-primary-foreground hover:bg-primary-foreground/20"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-lg font-bold">SMS आवेदन</h1>
              <p className="text-sm opacity-90">SMS Application</p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-6">
          <Card className="p-6">
            <div className="text-center space-y-4">
              <MessageSquare className="w-16 h-16 text-primary mx-auto" />
              <div>
                <h2 className="text-xl font-bold text-foreground">SMS से आवेदन करें</h2>
                <p className="text-muted-foreground">Apply via SMS</p>
              </div>
            </div>
          </Card>

          {!isSubmitted ? (
            <Card className="p-4">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">मोबाइल नंबर • Mobile Number</label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="10 अंकों का नंबर • 10 digit number"
                    className="w-full mt-1 px-3 py-3 border border-input bg-background rounded-md text-lg"
                  />
                </div>

                <Button onClick={handleSubmit} disabled={phoneNumber.length !== 10} className="w-full">
                  SMS भेजें • Send SMS
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="p-6 text-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
              <p className="text-foreground font-medium">SMS भेजा जा रहा है...</p>
              <p className="text-sm text-muted-foreground">Sending SMS...</p>
            </Card>
          )}

          <Card className="p-4 bg-accent/10 border-accent/20">
            <h3 className="font-semibold text-foreground mb-2">कैसे काम करता है?</h3>
            <p className="text-sm text-muted-foreground mb-2">How it works?</p>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>• आपको SMS मिलेगा • You'll receive an SMS</p>
              <p>• जवाब में जानकारी भेजें • Reply with your information</p>
              <p>• हम आपसे कॉल करेंगे • We'll call you back</p>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  if (currentStep === "documents") {
    return (
      <DocumentVerification
        onBack={() => setCurrentStep("review")}
        onComplete={handleDocumentsComplete}
        formData={formData}
      />
    )
  }

  if (currentStep === "sms-fallback") {
    return <SMSFallbackFlow onBack={() => setCurrentStep("voice")} />
  }

  if (currentStep === "review") {
    return (
      <FormReviewStep
        formData={formData}
        setFormData={setFormData}
        onBack={() => setCurrentStep("voice")}
        onSubmit={handleFormSubmit}
      />
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-4">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="text-primary-foreground hover:bg-primary-foreground/20"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-lg font-bold">नया ऋण आवेदन</h1>
            <p className="text-sm opacity-90">New Loan Application</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Voice Recording Interface */}
        <Card className="p-6">
          <div className="text-center space-y-6">
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-foreground">अपनी जरूरत बताएं</h2>
              <p className="text-muted-foreground">Tell us your requirements</p>
            </div>

            {/* Recording Button */}
            <div className="relative">
              <Button
                onClick={isRecording ? handleStopRecording : handleStartRecording}
                disabled={isProcessing}
                className={`w-32 h-32 rounded-full text-white transition-all duration-300 ${
                  isRecording
                    ? "bg-destructive hover:bg-destructive/90 animate-pulse"
                    : "bg-primary hover:bg-primary/90"
                } ${isProcessing ? "opacity-50" : ""}`}
              >
                {isProcessing ? (
                  <Loader2 className="w-12 h-12 animate-spin" />
                ) : isRecording ? (
                  <MicOff className="w-12 h-12" />
                ) : (
                  <Mic className="w-12 h-12" />
                )}
              </Button>

              {isRecording && (
                <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2">
                  <div className="bg-destructive text-white px-3 py-1 rounded-full text-sm font-medium">
                    {formatTime(recordingTime)}
                  </div>
                </div>
              )}
            </div>

            {/* Instructions */}
            <div className="space-y-3">
              {!isRecording && !isProcessing && (
                <div className="text-center">
                  <p className="text-foreground font-medium mb-2">माइक दबाकर बोलना शुरू करें</p>
                  <p className="text-sm text-muted-foreground">Press mic and start speaking</p>
                </div>
              )}

              {isRecording && (
                <div className="text-center">
                  <p className="text-destructive font-medium mb-2">रिकॉर्डिंग चल रही है...</p>
                  <p className="text-sm text-muted-foreground">Recording in progress...</p>
                </div>
              )}

              {isProcessing && (
                <div className="text-center">
                  <p className="text-primary font-medium mb-2">AI आपकी बात समझ रहा है...</p>
                  <p className="text-sm text-muted-foreground">AI is understanding your speech...</p>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Sample Questions */}
        <Card className="p-4 bg-muted">
          <h3 className="font-semibold text-foreground mb-3">उदाहरण प्रश्न • Sample Questions</h3>
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground">• "मुझे खेती के लिए 50,000 रुपए चाहिए"</p>
            <p className="text-muted-foreground">• "मैं किसान हूं, ट्रैक्टर खरीदना है"</p>
            <p className="text-muted-foreground">• "दुकान के लिए 1 लाख रुपए का लोन चाहिए"</p>
          </div>
        </Card>

        {/* Offline/SMS Fallback */}
        {!isOnline && (
          <Card className="p-4 border-2 border-dashed border-muted-foreground/30">
            <div className="flex items-center space-x-3">
              <WifiOff className="w-6 h-6 text-muted-foreground" />
              <div className="flex-1">
                <p className="font-medium text-foreground">ऑफलाइन मोड</p>
                <p className="text-sm text-muted-foreground">डेटा स्थानीय रूप से सेव हो रहा है • Data being saved locally</p>
              </div>
            </div>
            <Button onClick={() => setCurrentStep("sms-fallback")} variant="outline" className="w-full mt-3">
              <MessageSquare className="w-4 h-4 mr-2" />
              SMS से आवेदन करें • Apply via SMS
            </Button>
          </Card>
        )}

        {/* Help Section */}
        <Card className="p-4 bg-accent/10 border-accent/20">
          <div className="flex items-start space-x-3">
            <Phone className="w-5 h-5 text-accent mt-1" />
            <div>
              <p className="font-medium text-foreground">मदद चाहिए?</p>
              <p className="text-sm text-muted-foreground mb-2">Need Help?</p>
              <p className="text-sm text-accent font-medium">कॉल करें: 1800-123-4567</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

function FormReviewStep({
  formData,
  setFormData,
  onBack,
  onSubmit,
}: {
  formData: LoanFormData
  setFormData: (data: LoanFormData) => void
  onBack: () => void
  onSubmit: () => void
}) {
  const [isEditing, setIsEditing] = useState<string | null>(null)
  const { isOnline, addSyncItem } = useOffline()

  const handleFieldEdit = (field: keyof LoanFormData, value: string) => {
    const updatedData = { ...formData, [field]: value }
    setFormData(updatedData)
    setIsEditing(null)

    if (!isOnline) {
      addSyncItem({
        type: "form",
        status: "pending",
        data: updatedData,
      })
    }
  }

  const fields = [
    { key: "name" as keyof LoanFormData, label: "नाम • Name", type: "text" },
    { key: "income" as keyof LoanFormData, label: "मासिक आय • Monthly Income", type: "number" },
    { key: "amount" as keyof LoanFormData, label: "ऋण राशि • Loan Amount", type: "number" },
    { key: "purpose" as keyof LoanFormData, label: "उद्देश्य • Purpose", type: "text" },
    { key: "occupation" as keyof LoanFormData, label: "व्यवसाय • Occupation", type: "text" },
    { key: "address" as keyof LoanFormData, label: "पता • Address", type: "text" },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-4">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="text-primary-foreground hover:bg-primary-foreground/20"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-lg font-bold">जानकारी की जांच करें</h1>
            <p className="text-sm opacity-90">Review Information</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <Card className="p-4">
          <h2 className="text-lg font-semibold mb-4 text-foreground">आपकी जानकारी • Your Information</h2>

          <div className="space-y-4">
            {fields.map((field) => (
              <div key={field.key} className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">{field.label}</label>

                {isEditing === field.key ? (
                  <div className="flex space-x-2">
                    <input
                      type={field.type}
                      defaultValue={formData[field.key]}
                      className="flex-1 px-3 py-2 border border-input bg-background rounded-md"
                      onBlur={(e) => handleFieldEdit(field.key, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleFieldEdit(field.key, e.currentTarget.value)
                        }
                      }}
                      autoFocus
                    />
                  </div>
                ) : (
                  <div
                    className="p-3 bg-muted rounded-md cursor-pointer hover:bg-muted/80 transition-colors"
                    onClick={() => setIsEditing(field.key)}
                  >
                    <p className="text-foreground">{formData[field.key] || "जानकारी नहीं मिली • Not provided"}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>

        {!isOnline && (
          <Card className="p-4 border-2 border-dashed border-muted-foreground/30">
            <div className="flex items-center space-x-3">
              <WifiOff className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">ऑफलाइन मोड</p>
                <p className="text-sm text-muted-foreground">जानकारी स्थानीय रूप से सेव है • Information saved locally</p>
              </div>
            </div>
          </Card>
        )}

        <div className="flex space-x-3">
          <Button variant="outline" onClick={onBack} className="flex-1 bg-transparent">
            वापस जाएं • Go Back
          </Button>
          <Button onClick={onSubmit} className="flex-1">
            आगे बढ़ें • Continue
          </Button>
        </div>
      </div>
    </div>
  )
}
