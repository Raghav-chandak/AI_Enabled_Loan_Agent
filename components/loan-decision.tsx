"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  CheckCircle,
  XCircle,
  Play,
  Pause,
  Volume2,
  MessageSquare,
  ArrowLeft,
  FileText,
  Calendar,
  IndianRupee,
  WifiOff,
  Phone,
} from "lucide-react"
import RepaymentPlanning from "./repayment-planning"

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

interface LoanDecision {
  status: "approved" | "declined"
  amount?: number
  interestRate?: number
  tenure?: number
  emi?: number
  reasons: string[]
  riskScore: number
}

interface RepaymentSchedule {
  month: number
  amount: number
  dueDate: string
  season?: string
}

export default function LoanDecisionScreen({
  formData,
  documents,
  onBack,
  onContinue,
}: {
  formData: LoanFormData
  documents: DocumentData[]
  onBack: () => void
  onContinue: () => void
}) {
  const [isProcessing, setIsProcessing] = useState(true)
  const [decision, setDecision] = useState<LoanDecision | null>(null)
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)
  const [audioProgress, setAudioProgress] = useState(0)
  const [isOffline, setIsOffline] = useState(false)
  const [smsDelivered, setSmsDelivered] = useState(false)
  const [showRepaymentPlanning, setShowRepaymentPlanning] = useState(false)

  // Simulate AI processing and decision making
  useEffect(() => {
    const processApplication = () => {
      setTimeout(() => {
        // Simulate AI decision based on form data
        const income = Number.parseInt(formData.income) || 0
        const requestedAmount = Number.parseInt(formData.amount) || 0
        const isApproved = income >= 10000 && requestedAmount <= income * 40 // Simple logic

        const mockDecision: LoanDecision = isApproved
          ? {
              status: "approved",
              amount: Math.min(requestedAmount, income * 40),
              interestRate: 12.5,
              tenure: 24,
              emi: Math.round((Math.min(requestedAmount, income * 40) * 1.125) / 24),
              reasons: ["आपकी मासिक आय पर्याप्त है", "दस्तावेज़ सत्यापित हैं", "क्रेडिट स्कोर अच्छा है"],
              riskScore: 75,
            }
          : {
              status: "declined",
              reasons: ["मासिक आय कम है", "अनुरोधित राशि अधिक है", "जोखिम स्कोर कम है"],
              riskScore: 45,
            }

        setDecision(mockDecision)
        setIsProcessing(false)
      }, 4000)
    }

    processApplication()
  }, [formData])

  // Simulate audio playback
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isPlayingAudio) {
      interval = setInterval(() => {
        setAudioProgress((prev) => {
          if (prev >= 100) {
            setIsPlayingAudio(false)
            return 0
          }
          return prev + 2
        })
      }, 100)
    }
    return () => clearInterval(interval)
  }, [isPlayingAudio])

  const handlePlayAudio = () => {
    setIsPlayingAudio(!isPlayingAudio)
    if (!isPlayingAudio) {
      setAudioProgress(0)
    }
  }

  const handleSendSMS = () => {
    setSmsDelivered(true)
  }

  const handlePlanEMI = () => {
    setShowRepaymentPlanning(true)
  }

  const handleRepaymentApproval = (schedule: RepaymentSchedule[]) => {
    console.log("Repayment schedule approved:", schedule)
    onContinue()
  }

  if (showRepaymentPlanning && decision?.status === "approved") {
    return (
      <RepaymentPlanning
        loanDetails={{
          amount: decision.amount!,
          interestRate: decision.interestRate!,
          tenure: decision.tenure!,
          emi: decision.emi!,
        }}
        onBack={() => setShowRepaymentPlanning(false)}
        onApprove={handleRepaymentApproval}
      />
    )
  }

  if (isProcessing) {
    return (
      <div className="min-h-screen bg-background p-4 flex flex-col items-center justify-center">
        <div className="w-full max-w-md space-y-6 text-center">
          <div className="w-20 h-20 mx-auto bg-primary rounded-full flex items-center justify-center animate-pulse">
            <FileText className="w-10 h-10 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground mb-2">AI आपका आवेदन देख रहा है</h2>
            <p className="text-muted-foreground">AI is reviewing your application</p>
          </div>
          <div className="space-y-2">
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-primary h-2 rounded-full animate-pulse" style={{ width: "60%" }}></div>
            </div>
            <p className="text-sm text-muted-foreground">कृपया प्रतीक्षा करें... • Please wait...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!decision) return null

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className={`${decision.status === "approved" ? "bg-accent" : "bg-destructive"} text-white p-4`}>
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-white hover:bg-white/20">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-lg font-bold">ऋण निर्णय</h1>
            <p className="text-sm opacity-90">Loan Decision</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Decision Status */}
        <Card className="p-6">
          <div className="text-center space-y-4">
            <div
              className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${
                decision.status === "approved" ? "bg-accent" : "bg-destructive"
              }`}
            >
              {decision.status === "approved" ? (
                <CheckCircle className="w-10 h-10 text-white" />
              ) : (
                <XCircle className="w-10 h-10 text-white" />
              )}
            </div>

            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {decision.status === "approved" ? "ऋण स्वीकृत!" : "ऋण अस्वीकृत"}
              </h2>
              <p className="text-muted-foreground">
                {decision.status === "approved" ? "Loan Approved!" : "Loan Declined"}
              </p>
            </div>

            {decision.status === "approved" && (
              <div className="bg-accent/10 rounded-lg p-4">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <IndianRupee className="w-5 h-5 text-accent" />
                  <span className="text-2xl font-bold text-foreground">{decision.amount?.toLocaleString("en-IN")}</span>
                </div>
                <p className="text-sm text-muted-foreground">स्वीकृत राशि • Approved Amount</p>
              </div>
            )}
          </div>
        </Card>

        {/* Risk Narrator */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Volume2 className="w-5 h-5 text-accent" />
              <h3 className="font-semibold text-foreground">AI व्याख्या • AI Explanation</h3>
            </div>
            <Button
              onClick={handlePlayAudio}
              variant="outline"
              size="sm"
              className="flex items-center space-x-2 bg-transparent"
            >
              {isPlayingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlayingAudio ? "रोकें" : "सुनें"}</span>
            </Button>
          </div>

          {isPlayingAudio && (
            <div className="mb-4">
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-accent h-2 rounded-full transition-all duration-100"
                  style={{ width: `${audioProgress}%` }}
                ></div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">ऑडियो चल रहा है... • Audio playing...</p>
            </div>
          )}

          <div className="space-y-3">
            <div>
              <h4 className="font-medium text-foreground mb-2">निर्णय के कारण • Decision Reasons</h4>
              <ul className="space-y-2">
                {decision.reasons.map((reason, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-sm text-muted-foreground">{reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between pt-2 border-t">
              <span className="text-sm font-medium text-foreground">जोखिम स्कोर • Risk Score</span>
              <Badge
                variant={decision.riskScore >= 70 ? "default" : decision.riskScore >= 50 ? "secondary" : "destructive"}
              >
                {decision.riskScore}/100
              </Badge>
            </div>
          </div>
        </Card>

        {/* Loan Details (if approved) */}
        {decision.status === "approved" && (
          <Card className="p-4">
            <h3 className="font-semibold text-foreground mb-4">ऋण विवरण • Loan Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">ब्याज दर</p>
                <p className="font-bold text-foreground">{decision.interestRate}%</p>
                <p className="text-xs text-muted-foreground">Interest Rate</p>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">अवधि</p>
                <p className="font-bold text-foreground">{decision.tenure} महीने</p>
                <p className="text-xs text-muted-foreground">Tenure (Months)</p>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg col-span-2">
                <p className="text-sm text-muted-foreground">मासिक EMI</p>
                <p className="text-xl font-bold text-foreground">₹{decision.emi?.toLocaleString("en-IN")}</p>
                <p className="text-xs text-muted-foreground">Monthly EMI</p>
              </div>
            </div>
          </Card>
        )}

        {/* SMS Delivery */}
        <Card className="p-4 bg-muted">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <MessageSquare className="w-5 h-5 text-accent" />
              <div>
                <p className="font-medium text-foreground">SMS रिपोर्ट</p>
                <p className="text-sm text-muted-foreground">SMS Report</p>
              </div>
            </div>
            {!smsDelivered ? (
              <Button onClick={handleSendSMS} variant="outline" size="sm">
                भेजें • Send
              </Button>
            ) : (
              <Badge variant="default" className="bg-accent">
                भेजा गया • Sent
              </Badge>
            )}
          </div>
          {smsDelivered && (
            <p className="text-xs text-muted-foreground mt-2">
              निर्णय की जानकारी आपके फोन पर भेज दी गई है • Decision details sent to your phone
            </p>
          )}
        </Card>

        {/* Offline Status */}
        {isOffline && (
          <Card className="p-4 border-2 border-dashed border-muted-foreground/30">
            <div className="flex items-center space-x-3">
              <WifiOff className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">ऑफलाइन मोड</p>
                <p className="text-sm text-muted-foreground">
                  निर्णय सेव हो गया है, बाद में सिंक होगा • Decision saved, will sync later
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          {decision.status === "approved" ? (
            <>
              <Button onClick={handlePlanEMI} className="w-full h-12 text-lg font-medium">
                <Calendar className="w-5 h-5 mr-2" />
                EMI प्लान करें • Plan EMI Schedule
              </Button>
              <Button variant="outline" className="w-full bg-transparent">
                <Phone className="w-4 h-4 mr-2" />
                सहायता के लिए कॉल करें • Call for Support
              </Button>
            </>
          ) : (
            <>
              <Button onClick={onBack} variant="outline" className="w-full bg-transparent">
                आवेदन में सुधार करें • Improve Application
              </Button>
              <Button variant="outline" className="w-full bg-transparent">
                <Phone className="w-4 h-4 mr-2" />
                सहायता के लिए कॉल करें • Call for Support
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
