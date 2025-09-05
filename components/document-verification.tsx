"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Camera, Check, RotateCcw, ArrowLeft, FileText, CreditCard, WifiOff, Loader2, AlertCircle } from "lucide-react"
import LoanDecisionScreen from "./loan-decision"

interface DocumentData {
  type: "aadhaar" | "pan"
  number: string
  name: string
  dateOfBirth?: string
  address?: string
}

interface LoanFormData {
  name: string
  income: string
  purpose: string
  amount: string
  occupation: string
  address: string
}

export default function DocumentVerification({
  onBack,
  onComplete,
  formData,
}: {
  onBack: () => void
  onComplete: (documents: DocumentData[]) => void
  formData: LoanFormData
}) {
  const [currentStep, setCurrentStep] = useState<"select" | "capture" | "verify" | "complete" | "decision">("select")
  const [selectedDocType, setSelectedDocType] = useState<"aadhaar" | "pan" | null>(null)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isOffline, setIsOffline] = useState(false)
  const [extractedData, setExtractedData] = useState<DocumentData | null>(null)
  const [verifiedDocuments, setVerifiedDocuments] = useState<DocumentData[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const documentTypes = [
    {
      type: "aadhaar" as const,
      title: "आधार कार्ड",
      subtitle: "Aadhaar Card",
      description: "पहचान के लिए • For Identity",
      icon: FileText,
      required: true,
    },
    {
      type: "pan" as const,
      title: "पैन कार्ड",
      subtitle: "PAN Card",
      description: "आय प्रमाण के लिए • For Income Proof",
      icon: CreditCard,
      required: false,
    },
  ]

  const handleDocumentSelect = (type: "aadhaar" | "pan") => {
    setSelectedDocType(type)
    setCurrentStep("capture")
  }

  const handleImageCapture = () => {
    // Simulate image capture
    setCapturedImage("/document-scan.jpg")
    setCurrentStep("verify")
    setIsProcessing(true)

    // Simulate OCR processing
    setTimeout(() => {
      const mockData: DocumentData =
        selectedDocType === "aadhaar"
          ? {
              type: "aadhaar",
              number: "1234 5678 9012",
              name: "राम कुमार",
              dateOfBirth: "01/01/1985",
              address: "गांव - रामपुर, जिला - बरेली, उत्तर प्रदेश",
            }
          : {
              type: "pan",
              number: "ABCDE1234F",
              name: "राम कुमार",
            }

      setExtractedData(mockData)
      setIsProcessing(false)
    }, 2000)
  }

  const handleVerifyDocument = () => {
    if (extractedData) {
      setVerifiedDocuments([...verifiedDocuments, extractedData])

      // Check if we need more documents
      const hasAadhaar = verifiedDocuments.some((doc) => doc.type === "aadhaar") || extractedData.type === "aadhaar"

      if (hasAadhaar) {
        setCurrentStep("complete")
      } else {
        // Reset for next document
        setCurrentStep("select")
        setSelectedDocType(null)
        setCapturedImage(null)
        setExtractedData(null)
      }
    }
  }

  const handleRetake = () => {
    setCapturedImage(null)
    setExtractedData(null)
    setCurrentStep("capture")
  }

  const handleProceedToDecision = () => {
    setCurrentStep("decision")
  }

  if (currentStep === "decision") {
    return (
      <LoanDecisionScreen
        formData={formData}
        documents={verifiedDocuments}
        onBack={() => setCurrentStep("complete")}
        onContinue={() => onComplete(verifiedDocuments)}
      />
    )
  }

  if (currentStep === "complete") {
    return (
      <div className="min-h-screen bg-background p-4 flex flex-col items-center justify-center">
        <div className="w-full max-w-md space-y-6 text-center">
          <div className="w-20 h-20 mx-auto bg-accent rounded-full flex items-center justify-center">
            <Check className="w-10 h-10 text-accent-foreground" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground mb-2">दस्तावेज़ सत्यापित!</h2>
            <p className="text-muted-foreground">Documents Verified Successfully!</p>
          </div>

          <div className="space-y-2">
            {verifiedDocuments.map((doc, index) => (
              <Card key={index} className="p-3 text-left">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">{doc.type === "aadhaar" ? "आधार कार्ड" : "पैन कार्ड"}</p>
                    <p className="text-sm text-muted-foreground">{doc.number}</p>
                  </div>
                  <Badge variant="secondary" className="bg-accent/20 text-accent">
                    <Check className="w-3 h-3 mr-1" />
                    सत्यापित
                  </Badge>
                </div>
              </Card>
            ))}
          </div>

          {isOffline && (
            <Card className="p-3 bg-muted border-dashed border-muted-foreground/30">
              <div className="flex items-center space-x-2">
                <WifiOff className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">ऑफलाइन सेव किया गया • Saved Offline</span>
              </div>
            </Card>
          )}

          <Button onClick={handleProceedToDecision} className="w-full">
            ऋण निर्णय देखें • View Loan Decision
          </Button>
        </div>
      </div>
    )
  }

  if (currentStep === "verify" && extractedData) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-primary text-primary-foreground p-4">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRetake}
              className="text-primary-foreground hover:bg-primary-foreground/20"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-lg font-bold">जानकारी की जांच करें</h1>
              <p className="text-sm opacity-90">Verify Information</p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {isProcessing ? (
            <Card className="p-6 text-center">
              <Loader2 className="w-12 h-12 mx-auto text-primary animate-spin mb-4" />
              <p className="font-medium text-foreground">AI दस्तावेज़ पढ़ रहा है...</p>
              <p className="text-sm text-muted-foreground">AI is reading the document...</p>
            </Card>
          ) : (
            <>
              <Card className="p-4">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center">
                    {selectedDocType === "aadhaar" ? (
                      <FileText className="w-6 h-6 text-accent-foreground" />
                    ) : (
                      <CreditCard className="w-6 h-6 text-accent-foreground" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {selectedDocType === "aadhaar" ? "आधार कार्ड" : "पैन कार्ड"}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {selectedDocType === "aadhaar" ? "Aadhaar Card" : "PAN Card"}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">नाम • Name</p>
                    <p className="text-foreground">{extractedData.name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      {selectedDocType === "aadhaar" ? "आधार नंबर • Aadhaar Number" : "पैन नंबर • PAN Number"}
                    </p>
                    <p className="text-foreground font-mono">{extractedData.number}</p>
                  </div>
                  {extractedData.dateOfBirth && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">जन्म तिथि • Date of Birth</p>
                      <p className="text-foreground">{extractedData.dateOfBirth}</p>
                    </div>
                  )}
                  {extractedData.address && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">पता • Address</p>
                      <p className="text-foreground">{extractedData.address}</p>
                    </div>
                  )}
                </div>
              </Card>

              <div className="space-y-3">
                <Button onClick={handleVerifyDocument} className="w-full h-12 text-lg font-medium">
                  <Check className="w-5 h-5 mr-2" />
                  सही है, सत्यापित करें • Correct, Verify
                </Button>
                <Button onClick={handleRetake} variant="outline" className="w-full bg-transparent">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  दोबारा फोटो लें • Retake Photo
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  if (currentStep === "capture") {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-primary text-primary-foreground p-4">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentStep("select")}
              className="text-primary-foreground hover:bg-primary-foreground/20"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-lg font-bold">{selectedDocType === "aadhaar" ? "आधार कार्ड फोटो" : "पैन कार्ड फोटो"}</h1>
              <p className="text-sm opacity-90">
                {selectedDocType === "aadhaar" ? "Aadhaar Card Photo" : "PAN Card Photo"}
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-6">
          {/* Camera Interface */}
          <Card className="p-6">
            <div className="text-center space-y-4">
              <div className="relative">
                <div className="w-full h-48 bg-muted rounded-lg border-2 border-dashed border-muted-foreground/30 flex items-center justify-center">
                  {capturedImage ? (
                    <img
                      src={capturedImage || "/placeholder.svg"}
                      alt="Captured document"
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <div className="text-center">
                      <Camera className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                      <p className="text-muted-foreground">कैमरा व्यू • Camera View</p>
                    </div>
                  )}
                </div>

                {/* Document Guide Overlay */}
                {!capturedImage && (
                  <div className="absolute inset-4 border-2 border-accent rounded-lg flex items-center justify-center">
                    <div className="text-center text-accent">
                      <div className="w-16 h-10 border-2 border-accent rounded mx-auto mb-2"></div>
                      <p className="text-xs font-medium">
                        {selectedDocType === "aadhaar" ? "आधार कार्ड यहाँ रखें" : "पैन कार्ड यहाँ रखें"}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {!capturedImage ? (
                <Button onClick={handleImageCapture} className="w-full h-12 text-lg font-medium">
                  <Camera className="w-5 h-5 mr-2" />
                  फोटो लें • Take Photo
                </Button>
              ) : (
                <div className="space-y-3">
                  <Button onClick={handleImageCapture} className="w-full h-12 text-lg font-medium">
                    <Check className="w-5 h-5 mr-2" />
                    फोटो अच्छी है • Photo is Good
                  </Button>
                  <Button onClick={() => setCapturedImage(null)} variant="outline" className="w-full">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    दोबारा लें • Retake
                  </Button>
                </div>
              )}
            </div>
          </Card>

          {/* Instructions */}
          <Card className="p-4 bg-muted">
            <h3 className="font-semibold text-foreground mb-3">फोटो लेने के निर्देश • Photo Instructions</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                <span className="text-muted-foreground">अच्छी रोशनी में फोटो लें • Take photo in good light</span>
              </div>
              <div className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                <span className="text-muted-foreground">कार्ड को सीधा रखें • Keep card straight</span>
              </div>
              <div className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                <span className="text-muted-foreground">सभी कोने दिखाई दें • All corners should be visible</span>
              </div>
            </div>
          </Card>

          {/* Offline Indicator */}
          {isOffline && (
            <Card className="p-4 bg-muted border-dashed border-muted-foreground/30">
              <div className="flex items-center space-x-3">
                <WifiOff className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">ऑफलाइन मोड</p>
                  <p className="text-sm text-muted-foreground">फोटो सेव हो जाएगी, बाद में अपलोड होगी</p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    )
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
            <h1 className="text-lg font-bold">दस्तावेज़ सत्यापन</h1>
            <p className="text-sm opacity-90">Document Verification</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        <Card className="p-4 bg-accent/10 border-accent/20">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-accent mt-1" />
            <div>
              <p className="font-medium text-foreground">दस्तावेज़ की जरूरत</p>
              <p className="text-sm text-muted-foreground">
                ऋण के लिए पहचान प्रमाण आवश्यक है • Identity proof required for loan
              </p>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          {documentTypes.map((docType) => (
            <Card key={docType.type} className="p-0 overflow-hidden border-2 hover:border-primary transition-colors">
              <Button
                variant="ghost"
                onClick={() => handleDocumentSelect(docType.type)}
                className="w-full h-auto p-6 flex items-center justify-start space-x-4 hover:bg-card/50"
              >
                <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center flex-shrink-0">
                  <docType.icon className="w-8 h-8 text-primary-foreground" />
                </div>
                <div className="flex-1 text-left">
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className="text-lg font-semibold text-foreground">{docType.title}</h3>
                    {docType.required && (
                      <Badge variant="destructive" className="text-xs">
                        आवश्यक
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{docType.subtitle}</p>
                  <p className="text-xs text-muted-foreground mt-1">{docType.description}</p>
                </div>
                {verifiedDocuments.some((doc) => doc.type === docType.type) && (
                  <Check className="w-6 h-6 text-accent" />
                )}
              </Button>
            </Card>
          ))}
        </div>

        {verifiedDocuments.length > 0 && (
          <Button onClick={handleProceedToDecision} className="w-full h-12 text-lg font-medium">
            सभी दस्तावेज़ तैयार • All Documents Ready
          </Button>
        )}
      </div>
    </div>
  )
}
