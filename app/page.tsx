"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Mic, Phone, FileText, CreditCard, HelpCircle, Volume2, Wifi, WifiOff, Database } from "lucide-react"
import LoanApplication from "@/components/loan-application"
import { OfflineProvider, OfflineSyncStatus, OfflineSyncManager, useOffline } from "@/components/offline-sync-manager"

export default function LoanApp() {
  return (
    <OfflineProvider>
      <LoanAppContent />
      <OfflineSyncStatus />
    </OfflineProvider>
  )
}

function LoanAppContent() {
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null)
  const [onboardingStep, setOnboardingStep] = useState<"language" | "welcome" | "main">("language")
  const [currentView, setCurrentView] = useState<"main" | "loan-application" | "sync-manager">("main")

  if (!selectedLanguage) {
    return (
      <LanguageSelection
        onLanguageSelect={(lang) => {
          setSelectedLanguage(lang)
          setOnboardingStep("welcome")
        }}
      />
    )
  }

  if (onboardingStep === "welcome" && selectedLanguage) {
    return <WelcomeOnboarding language={selectedLanguage} onComplete={() => setOnboardingStep("main")} />
  }

  if (currentView === "loan-application") {
    return <LoanApplication onBack={() => setCurrentView("main")} />
  }

  if (currentView === "sync-manager") {
    return <OfflineSyncManager />
  }

  return <MainDashboard language={selectedLanguage || "hi"} onNavigate={(view) => setCurrentView(view)} />
}

function LanguageSelection({ onLanguageSelect }: { onLanguageSelect: (lang: string) => void }) {
  const { isOnline } = useOffline()

  const languages = [
    { code: "hi", name: "हिंदी", englishName: "Hindi", flag: "🇮🇳" },
    { code: "te", name: "తెలుగు", englishName: "Telugu", flag: "🇮🇳" },
    { code: "bn", name: "বাংলা", englishName: "Bengali", flag: "🇮🇳" },
  ]

  return (
    <div className="min-h-screen bg-background p-4 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          {isOnline ? <Wifi className="w-4 h-4 text-accent" /> : <WifiOff className="w-4 h-4 text-muted-foreground" />}
          <span className="text-xs text-muted-foreground">{isOnline ? "ऑनलाइन • Online" : "ऑफलाइन • Offline"}</span>
        </div>
        <Volume2 className="w-5 h-5 text-accent" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center space-y-6">
            <div className="w-24 h-24 mx-auto bg-primary rounded-full flex items-center justify-center shadow-lg">
              <CreditCard className="w-12 h-12 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">ऋण सेवा</h1>
              <h2 className="text-xl font-semibold text-foreground mb-4">Loan Service</h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                अपनी भाषा चुनें
                <br />
                <span className="text-base">Choose your language</span>
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {languages.map((lang) => (
              <Button
                key={lang.code}
                onClick={() => onLanguageSelect(lang.code)}
                variant="outline"
                className="w-full h-20 text-xl font-medium border-2 hover:border-primary hover:bg-card transition-all duration-200 hover:scale-[1.02]"
              >
                <div className="flex items-center space-x-4">
                  <span className="text-3xl">{lang.flag}</span>
                  <div className="text-left">
                    <div className="font-bold">{lang.name}</div>
                    <div className="text-sm opacity-75">{lang.englishName}</div>
                  </div>
                </div>
              </Button>
            ))}
          </div>

          <Card className="p-6 bg-muted border-2 border-dashed border-muted-foreground/30">
            <div className="text-center space-y-3">
              <Phone className="w-8 h-8 mx-auto text-accent" />
              <div>
                <p className="font-semibold text-foreground">इंटरनेट नहीं है?</p>
                <p className="text-sm text-muted-foreground mb-2">No Internet?</p>
                <p className="text-lg font-bold text-primary">SMS: 9876543210</p>
                <p className="text-xs text-muted-foreground mt-2">"LOAN" लिखकर भेजें • Type "LOAN" and send</p>
              </div>
            </div>
          </Card>

          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 text-accent">
              <Mic className="w-4 h-4" />
              <span className="text-sm font-medium">आवाज़ समर्थित • Voice Supported</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function WelcomeOnboarding({ language, onComplete }: { language: string; onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(0)

  const onboardingSteps = [
    {
      icon: Mic,
      title: "आवाज़ से आवेदन करें",
      subtitle: "Apply with Voice",
      description: "बोलकर अपना ऋण आवेदन भरें। टाइप करने की जरूरत नहीं।",
      englishDesc: "Fill your loan application by speaking. No need to type.",
    },
    {
      icon: WifiOff,
      title: "ऑफलाइन में भी काम करे",
      subtitle: "Works Offline Too",
      description: "इंटरनेट नहीं है? कोई बात नहीं। बाद में अपडेट हो जाएगा।",
      englishDesc: "No internet? No problem. It will update later.",
    },
    {
      icon: Phone,
      title: "SMS से भी आवेदन करें",
      subtitle: "Apply via SMS Too",
      description: "फोन से SMS भेजकर भी ऋण के लिए आवेदन कर सकते हैं।",
      englishDesc: "You can also apply for loan by sending SMS from phone.",
    },
  ]

  const currentStepData = onboardingSteps[currentStep]

  return (
    <div className="min-h-screen bg-background p-4 flex flex-col items-center justify-center">
      <div className="w-full max-w-md space-y-8">
        {/* Progress indicator */}
        <div className="flex justify-center space-x-2">
          {onboardingSteps.map((_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full transition-colors ${index <= currentStep ? "bg-primary" : "bg-muted"}`}
            />
          ))}
        </div>

        <div className="text-center space-y-6">
          <div className="w-24 h-24 mx-auto bg-primary rounded-full flex items-center justify-center">
            <currentStepData.icon className="w-12 h-12 text-primary-foreground" />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2">{currentStepData.title}</h2>
            <h3 className="text-lg font-medium text-muted-foreground mb-4">{currentStepData.subtitle}</h3>
            <p className="text-foreground leading-relaxed mb-2">{currentStepData.description}</p>
            <p className="text-sm text-muted-foreground">{currentStepData.englishDesc}</p>
          </div>
        </div>

        <div className="space-y-4">
          {currentStep < onboardingSteps.length - 1 ? (
            <Button onClick={() => setCurrentStep(currentStep + 1)} className="w-full h-14 text-lg font-medium">
              आगे • Next
            </Button>
          ) : (
            <Button onClick={onComplete} className="w-full h-14 text-lg font-medium">
              शुरू करें • Get Started
            </Button>
          )}

          <Button onClick={onComplete} variant="ghost" className="w-full text-muted-foreground">
            छोड़ें • Skip
          </Button>
        </div>
      </div>
    </div>
  )
}

function MainDashboard({
  language,
  onNavigate,
}: {
  language: string
  onNavigate: (view: "loan-application" | "sync-manager") => void
}) {
  const { isOnline, syncItems } = useOffline()
  const pendingCount = syncItems.filter((item) => item.status === "pending" || item.status === "failed").length

  const menuItems = [
    {
      icon: Mic,
      title: "नया ऋण आवेदन",
      subtitle: "Apply for New Loan",
      description: "बोलकर आवेदन करें",
      color: "bg-primary",
      textColor: "text-primary-foreground",
      action: () => onNavigate("loan-application"),
    },
    {
      icon: FileText,
      title: "आवेदन स्थिति",
      subtitle: "Check Application",
      description: "अपना स्टेटस देखें",
      color: "bg-secondary",
      textColor: "text-secondary-foreground",
    },
    {
      icon: Phone,
      title: "कॉल का अनुरोध",
      subtitle: "Request Call",
      description: "हमसे बात करें",
      color: "bg-accent",
      textColor: "text-accent-foreground",
    },
    {
      icon: CreditCard,
      title: "EMI भुगतान",
      subtitle: "EMI Payment",
      description: "किस्त भरें",
      color: "bg-card",
      textColor: "text-card-foreground",
    },
    {
      icon: Database,
      title: "ऑफलाइन सिंक",
      subtitle: "Offline Sync",
      description: "डेटा सिंक करें",
      color: "bg-muted",
      textColor: "text-muted-foreground",
      action: () => onNavigate("sync-manager"),
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    {
      icon: HelpCircle,
      title: "सहायता",
      subtitle: "Help & Support",
      description: "मदद पाएं",
      color: "bg-muted",
      textColor: "text-muted-foreground",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">ऋण सेवा</h1>
            <p className="text-sm opacity-90">Loan Service</p>
          </div>
          <div className="w-10 h-10 bg-primary-foreground/20 rounded-full flex items-center justify-center">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Menu */}
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-1 gap-4">
          {menuItems.map((item, index) => (
            <Card key={index} className="p-0 overflow-hidden border-2 hover:border-primary transition-colors">
              <Button
                variant="ghost"
                className="w-full h-auto p-6 flex items-center justify-start space-x-4 hover:bg-card/50"
                onClick={item.action}
              >
                <div
                  className={`w-16 h-16 rounded-xl ${item.color} flex items-center justify-center flex-shrink-0 relative`}
                >
                  <item.icon className={`w-8 h-8 ${item.textColor}`} />
                  {item.badge && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-white rounded-full flex items-center justify-center text-xs font-bold">
                      {item.badge}
                    </div>
                  )}
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.subtitle}</p>
                  <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                </div>
              </Button>
            </Card>
          ))}
        </div>

        {/* Offline Status */}
        <div
          className={`rounded-lg p-4 text-center ${isOnline ? "bg-muted" : "bg-muted border-2 border-dashed border-muted-foreground/30"}`}
        >
          <div className="flex items-center justify-center space-x-2 text-muted-foreground">
            {isOnline ? (
              <>
                <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
                <span className="text-sm">ऑनलाइन • Online</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4" />
                <span className="text-sm">ऑफलाइन • Offline</span>
              </>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {isOnline ? "सभी सुविधाएं उपलब्ध • All features available" : "ऑफलाइन में भी काम करता है • Works offline too"}
          </p>
          {pendingCount > 0 && (
            <p className="text-xs text-accent mt-1 font-medium">{pendingCount} items pending sync</p>
          )}
        </div>
      </div>
    </div>
  )
}
