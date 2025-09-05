"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Play, Pause, Volume2, Check, ArrowLeft, Wheat, Briefcase, Clock, ChevronRight } from "lucide-react"

interface LoanDetails {
  amount: number
  interestRate: number
  tenure: number
  emi: number
}

interface RepaymentSchedule {
  month: number
  amount: number
  dueDate: string
  season?: string
}

export default function RepaymentPlanning({
  loanDetails,
  onBack,
  onApprove,
}: {
  loanDetails: LoanDetails
  onBack: () => void
  onApprove: (schedule: RepaymentSchedule[]) => void
}) {
  const [selectedPattern, setSelectedPattern] = useState<"monthly" | "seasonal" | "harvest" | null>(null)
  const [customSchedule, setCustomSchedule] = useState<RepaymentSchedule[]>([])
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)
  const [audioProgress, setAudioProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState<"pattern" | "schedule" | "confirm">("pattern")

  const incomePatterns = [
    {
      type: "monthly" as const,
      title: "मासिक आय",
      subtitle: "Monthly Income",
      description: "हर महीने समान आय • Same income every month",
      icon: Clock,
      example: "नौकरी, दुकान • Job, Shop",
    },
    {
      type: "seasonal" as const,
      title: "मौसमी आय",
      subtitle: "Seasonal Income",
      description: "कुछ महीनों में अधिक आय • Higher income in some months",
      icon: Briefcase,
      example: "मजदूरी, व्यापार • Labor, Business",
    },
    {
      type: "harvest" as const,
      title: "फसल आधारित",
      subtitle: "Harvest Based",
      description: "फसल के समय आय • Income during harvest",
      icon: Wheat,
      example: "खेती, कृषि • Farming, Agriculture",
    },
  ]

  // Generate schedule based on pattern
  useEffect(() => {
    if (selectedPattern) {
      generateSchedule(selectedPattern)
    }
  }, [selectedPattern])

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
          return prev + 3
        })
      }, 100)
    }
    return () => clearInterval(interval)
  }, [isPlayingAudio])

  const generateSchedule = (pattern: "monthly" | "seasonal" | "harvest") => {
    const schedules: RepaymentSchedule[] = []
    const totalAmount = loanDetails.amount
    const months = loanDetails.tenure

    if (pattern === "monthly") {
      // Equal monthly installments
      const monthlyEMI = Math.round((totalAmount * 1.125) / months)
      for (let i = 1; i <= months; i++) {
        schedules.push({
          month: i,
          amount: monthlyEMI,
          dueDate: getDateAfterMonths(i),
        })
      }
    } else if (pattern === "seasonal") {
      // Higher EMI in peak season (Oct-Mar), lower in off-season
      for (let i = 1; i <= months; i++) {
        const month = (new Date().getMonth() + i) % 12
        const isPeakSeason = month >= 9 || month <= 2 // Oct-Mar
        const baseEMI = Math.round((totalAmount * 1.125) / months)
        const seasonalEMI = isPeakSeason ? Math.round(baseEMI * 1.3) : Math.round(baseEMI * 0.7)

        schedules.push({
          month: i,
          amount: seasonalEMI,
          dueDate: getDateAfterMonths(i),
          season: isPeakSeason ? "पीक सीजन" : "ऑफ सीजन",
        })
      }
    } else if (pattern === "harvest") {
      // Bulk payments during harvest months (Apr, Oct)
      const harvestMonths = [4, 10] // April, October
      const regularEMI = Math.round((totalAmount * 0.1) / months) // Small maintenance amount
      const harvestPayment = Math.round(totalAmount * 0.45) // 45% during each harvest

      for (let i = 1; i <= months; i++) {
        const month = ((new Date().getMonth() + i) % 12) + 1
        const isHarvestMonth = harvestMonths.includes(month)

        schedules.push({
          month: i,
          amount: isHarvestMonth ? harvestPayment : regularEMI,
          dueDate: getDateAfterMonths(i),
          season: isHarvestMonth ? "फसल का समय" : "सामान्य",
        })
      }
    }

    setCustomSchedule(schedules)
  }

  const getDateAfterMonths = (months: number) => {
    const date = new Date()
    date.setMonth(date.getMonth() + months)
    return date.toLocaleDateString("hi-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  const handlePlayAudio = () => {
    setIsPlayingAudio(!isPlayingAudio)
    if (!isPlayingAudio) {
      setAudioProgress(0)
    }
  }

  const getTotalAmount = () => {
    return customSchedule.reduce((sum, payment) => sum + payment.amount, 0)
  }

  if (currentStep === "confirm") {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-accent text-accent-foreground p-4">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentStep("schedule")}
              className="text-accent-foreground hover:bg-accent-foreground/20"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-lg font-bold">EMI प्लान की पुष्टि करें</h1>
              <p className="text-sm opacity-90">Confirm EMI Plan</p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-6">
          <Card className="p-4 bg-accent/10 border-accent/20">
            <div className="text-center space-y-3">
              <Check className="w-12 h-12 mx-auto text-accent" />
              <div>
                <h3 className="font-semibold text-foreground">आपका EMI प्लान तैयार है</h3>
                <p className="text-sm text-muted-foreground">Your EMI plan is ready</p>
              </div>
            </div>
          </Card>

          {/* Summary */}
          <Card className="p-4">
            <h3 className="font-semibold text-foreground mb-4">योजना सारांश • Plan Summary</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">कुल राशि</p>
                <p className="font-bold text-foreground">₹{getTotalAmount().toLocaleString("en-IN")}</p>
                <p className="text-xs text-muted-foreground">Total Amount</p>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">अवधि</p>
                <p className="font-bold text-foreground">{loanDetails.tenure} महीने</p>
                <p className="text-xs text-muted-foreground">Duration</p>
              </div>
            </div>
          </Card>

          {/* Audio Explanation */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Volume2 className="w-5 h-5 text-accent" />
                <h3 className="font-semibold text-foreground">EMI प्लान सुनें</h3>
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
                <p className="text-xs text-muted-foreground mt-1">"आपका EMI प्लान आपकी आय के अनुसार बनाया गया है..."</p>
              </div>
            )}

            <p className="text-sm text-muted-foreground">
              आपकी {selectedPattern === "harvest" ? "फसल आधारित" : selectedPattern === "seasonal" ? "मौसमी" : "मासिक"}{" "}
              आय के अनुसार यह प्लान बनाया गया है।
            </p>
          </Card>

          {/* Terms & Conditions */}
          <Card className="p-4 bg-muted">
            <h3 className="font-semibold text-foreground mb-3">नियम व शर्तें • Terms & Conditions</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>• समय पर भुगतान न करने पर अतिरिक्त शुल्क लगेगा</p>
              <p>• EMI की तारीख बदली जा सकती है (महीने में एक बार)</p>
              <p>• पूर्व भुगतान की सुविधा उपलब्ध है</p>
            </div>
          </Card>

          <div className="space-y-3">
            <Button onClick={() => onApprove(customSchedule)} className="w-full h-12 text-lg font-medium">
              <Check className="w-5 h-5 mr-2" />
              EMI प्लान स्वीकार करें • Accept EMI Plan
            </Button>
            <Button onClick={() => setCurrentStep("schedule")} variant="outline" className="w-full">
              वापस जाकर बदलें • Go Back and Modify
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (currentStep === "schedule" && selectedPattern) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-primary text-primary-foreground p-4">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentStep("pattern")}
              className="text-primary-foreground hover:bg-primary-foreground/20"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-lg font-bold">EMI अनुसूची</h1>
              <p className="text-sm opacity-90">EMI Schedule</p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-4">
          <Card className="p-4 bg-accent/10 border-accent/20">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center">
                {selectedPattern === "harvest" ? (
                  <Wheat className="w-5 h-5 text-accent-foreground" />
                ) : selectedPattern === "seasonal" ? (
                  <Briefcase className="w-5 h-5 text-accent-foreground" />
                ) : (
                  <Clock className="w-5 h-5 text-accent-foreground" />
                )}
              </div>
              <div>
                <h3 className="font-semibold text-foreground">
                  {selectedPattern === "harvest"
                    ? "फसल आधारित योजना"
                    : selectedPattern === "seasonal"
                      ? "मौसमी योजना"
                      : "मासिक योजना"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  आपकी आय के अनुसार बनाई गई • Created according to your income
                </p>
              </div>
            </div>
          </Card>

          {/* Schedule List */}
          <div className="space-y-3">
            {customSchedule.slice(0, 6).map((payment, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                      {payment.month}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">₹{payment.amount.toLocaleString("en-IN")}</p>
                      <p className="text-sm text-muted-foreground">{payment.dueDate}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    {payment.season && (
                      <Badge variant="secondary" className="text-xs">
                        {payment.season}
                      </Badge>
                    )}
                  </div>
                </div>
              </Card>
            ))}

            {customSchedule.length > 6 && (
              <Card className="p-4 text-center">
                <p className="text-muted-foreground">
                  +{customSchedule.length - 6} और किस्तें • +{customSchedule.length - 6} more installments
                </p>
              </Card>
            )}
          </div>

          {/* Summary */}
          <Card className="p-4 bg-muted">
            <div className="flex items-center justify-between">
              <span className="font-medium text-foreground">कुल भुगतान • Total Payment</span>
              <span className="text-lg font-bold text-foreground">₹{getTotalAmount().toLocaleString("en-IN")}</span>
            </div>
          </Card>

          <Button onClick={() => setCurrentStep("confirm")} className="w-full h-12 text-lg font-medium">
            <ChevronRight className="w-5 h-5 mr-2" />
            इस प्लान को चुनें • Choose This Plan
          </Button>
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
            <h1 className="text-lg font-bold">EMI योजना बनाएं</h1>
            <p className="text-sm opacity-90">Create EMI Plan</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        <Card className="p-4 bg-accent/10 border-accent/20">
          <div className="text-center space-y-2">
            <Calendar className="w-12 h-12 mx-auto text-accent" />
            <div>
              <h3 className="font-semibold text-foreground">अपनी आय का पैटर्न चुनें</h3>
              <p className="text-sm text-muted-foreground">Choose your income pattern</p>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          {incomePatterns.map((pattern) => (
            <Card key={pattern.type} className="p-0 overflow-hidden border-2 hover:border-primary transition-colors">
              <Button
                variant="ghost"
                onClick={() => {
                  setSelectedPattern(pattern.type)
                  setCurrentStep("schedule")
                }}
                className="w-full h-auto p-6 flex items-center justify-start space-x-4 hover:bg-card/50"
              >
                <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center flex-shrink-0">
                  <pattern.icon className="w-8 h-8 text-primary-foreground" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-lg font-semibold text-foreground">{pattern.title}</h3>
                  <p className="text-sm text-muted-foreground">{pattern.subtitle}</p>
                  <p className="text-xs text-muted-foreground mt-1">{pattern.description}</p>
                  <p className="text-xs text-accent mt-1 font-medium">{pattern.example}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </Button>
            </Card>
          ))}
        </div>

        {/* Loan Summary */}
        <Card className="p-4 bg-muted">
          <h3 className="font-semibold text-foreground mb-3">ऋण विवरण • Loan Details</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">राशि • Amount</p>
              <p className="font-bold text-foreground">₹{loanDetails.amount.toLocaleString("en-IN")}</p>
            </div>
            <div>
              <p className="text-muted-foreground">ब्याज दर • Interest</p>
              <p className="font-bold text-foreground">{loanDetails.interestRate}%</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
