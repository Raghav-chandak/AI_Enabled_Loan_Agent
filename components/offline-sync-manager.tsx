"use client"

import type React from "react"

import { useState, useEffect, createContext, useContext } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Wifi,
  WifiOff,
  Upload,
  Download,
  RefreshCw,
  Check,
  AlertCircle,
  Clock,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react"

interface SyncItem {
  id: string
  type: "form" | "document" | "audio" | "decision"
  status: "pending" | "syncing" | "synced" | "failed"
  data: any
  timestamp: number
  retryCount: number
  size?: number
  progress?: number
}

interface OfflineContextType {
  isOnline: boolean
  syncItems: SyncItem[]
  addSyncItem: (item: Omit<SyncItem, "id" | "timestamp" | "retryCount">) => void
  syncAll: () => void
  syncItem: (id: string) => void
  removeSyncItem: (id: string) => void
}

const OfflineContext = createContext<OfflineContextType | null>(null)

export function OfflineProvider({ children }: { children: React.ReactNode }) {
  const [isOnline, setIsOnline] = useState(true)
  const [syncItems, setSyncItems] = useState<SyncItem[]>([])

  // Simulate network status changes
  useEffect(() => {
    const interval = setInterval(() => {
      // Randomly go offline/online for demo
      if (Math.random() < 0.1) {
        setIsOnline((prev) => !prev)
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  const addSyncItem = (item: Omit<SyncItem, "id" | "timestamp" | "retryCount">) => {
    const newItem: SyncItem = {
      ...item,
      id: Date.now().toString(),
      timestamp: Date.now(),
      retryCount: 0,
    }
    setSyncItems((prev) => [...prev, newItem])
  }

  const syncItem = async (id: string) => {
    setSyncItems((prev) => prev.map((item) => (item.id === id ? { ...item, status: "syncing", progress: 0 } : item)))

    // Simulate sync process
    for (let progress = 0; progress <= 100; progress += 10) {
      await new Promise((resolve) => setTimeout(resolve, 200))
      setSyncItems((prev) => prev.map((item) => (item.id === id ? { ...item, progress } : item)))
    }

    // Simulate success/failure
    const success = Math.random() > 0.2 // 80% success rate
    setSyncItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: success ? "synced" : "failed",
              retryCount: success ? item.retryCount : item.retryCount + 1,
              progress: success ? 100 : 0,
            }
          : item,
      ),
    )
  }

  const syncAll = async () => {
    const pendingItems = syncItems.filter((item) => item.status === "pending" || item.status === "failed")
    for (const item of pendingItems) {
      await syncItem(item.id)
    }
  }

  const removeSyncItem = (id: string) => {
    setSyncItems((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <OfflineContext.Provider
      value={{
        isOnline,
        syncItems,
        addSyncItem,
        syncAll,
        syncItem,
        removeSyncItem,
      }}
    >
      {children}
    </OfflineContext.Provider>
  )
}

export function useOffline() {
  const context = useContext(OfflineContext)
  if (!context) {
    throw new Error("useOffline must be used within OfflineProvider")
  }
  return context
}

export function OfflineSyncStatus() {
  const { isOnline, syncItems } = useOffline()
  const [isExpanded, setIsExpanded] = useState(false)

  const pendingCount = syncItems.filter((item) => item.status === "pending" || item.status === "failed").length
  const syncingCount = syncItems.filter((item) => item.status === "syncing").length

  if (syncItems.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Card className="p-3 shadow-lg border-2">
        <Button
          variant="ghost"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full p-2 h-auto flex items-center justify-between"
        >
          <div className="flex items-center space-x-2">
            {isOnline ? (
              <Wifi className="w-4 h-4 text-accent" />
            ) : (
              <WifiOff className="w-4 h-4 text-muted-foreground" />
            )}
            <span className="text-sm font-medium">{pendingCount > 0 ? `${pendingCount} pending` : "All synced"}</span>
            {syncingCount > 0 && (
              <Badge variant="secondary" className="text-xs">
                {syncingCount} syncing
              </Badge>
            )}
          </div>
          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </Button>

        {isExpanded && (
          <div className="mt-3 space-y-2 max-h-60 overflow-y-auto">
            {syncItems.map((item) => (
              <SyncItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

function SyncItemCard({ item }: { item: SyncItem }) {
  const { syncItem, removeSyncItem } = useOffline()

  const getStatusIcon = () => {
    switch (item.status) {
      case "pending":
        return <Clock className="w-4 h-4 text-muted-foreground" />
      case "syncing":
        return <RefreshCw className="w-4 h-4 text-primary animate-spin" />
      case "synced":
        return <Check className="w-4 h-4 text-accent" />
      case "failed":
        return <AlertCircle className="w-4 h-4 text-destructive" />
    }
  }

  const getTypeLabel = () => {
    switch (item.type) {
      case "form":
        return "फॉर्म डेटा • Form Data"
      case "document":
        return "दस्तावेज़ • Document"
      case "audio":
        return "ऑडियो • Audio"
      case "decision":
        return "निर्णय • Decision"
    }
  }

  return (
    <div className="p-2 bg-muted rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          {getStatusIcon()}
          <span className="text-xs font-medium">{getTypeLabel()}</span>
        </div>
        <div className="flex items-center space-x-1">
          {item.status === "failed" && (
            <Button size="sm" variant="ghost" onClick={() => syncItem(item.id)} className="h-6 px-2 text-xs">
              Retry
            </Button>
          )}
          {item.status === "synced" && (
            <Button size="sm" variant="ghost" onClick={() => removeSyncItem(item.id)} className="h-6 px-2 text-xs">
              <X className="w-3 h-3" />
            </Button>
          )}
        </div>
      </div>

      {item.status === "syncing" && item.progress !== undefined && (
        <div className="space-y-1">
          <Progress value={item.progress} className="h-1" />
          <p className="text-xs text-muted-foreground">{item.progress}% uploaded</p>
        </div>
      )}

      {item.status === "failed" && (
        <p className="text-xs text-destructive">Retry {item.retryCount}/3 • Failed to sync</p>
      )}

      {item.size && <p className="text-xs text-muted-foreground">{(item.size / 1024).toFixed(1)} KB</p>}
    </div>
  )
}

export function OfflineSyncManager() {
  const { isOnline, syncItems, syncAll } = useOffline()
  const [showDetails, setShowDetails] = useState(false)

  const pendingItems = syncItems.filter((item) => item.status === "pending" || item.status === "failed")
  const syncedItems = syncItems.filter((item) => item.status === "synced")
  const syncingItems = syncItems.filter((item) => item.status === "syncing")

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground p-4">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 bg-primary-foreground/20 rounded-full flex items-center justify-center">
            {isOnline ? <Wifi className="w-6 h-6" /> : <WifiOff className="w-6 h-6" />}
          </div>
          <div>
            <h1 className="text-lg font-bold">ऑफलाइन सिंक • Offline Sync</h1>
            <p className="text-sm opacity-90">{isOnline ? "ऑनलाइन • Online" : "ऑफलाइन • Offline"}</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Connection Status */}
        <Card
          className={`p-4 ${isOnline ? "bg-accent/10 border-accent/20" : "bg-muted border-dashed border-muted-foreground/30"}`}
        >
          <div className="flex items-center space-x-3">
            {isOnline ? (
              <Wifi className="w-6 h-6 text-accent" />
            ) : (
              <WifiOff className="w-6 h-6 text-muted-foreground" />
            )}
            <div>
              <p className="font-medium text-foreground">{isOnline ? "इंटरनेट कनेक्शन अच्छा है" : "इंटरनेट कनेक्शन नहीं है"}</p>
              <p className="text-sm text-muted-foreground">
                {isOnline ? "Internet connection is good" : "No internet connection"}
              </p>
            </div>
          </div>
        </Card>

        {/* Sync Summary */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="p-4 text-center">
            <div className="w-8 h-8 mx-auto mb-2 bg-muted-foreground/20 rounded-full flex items-center justify-center">
              <Clock className="w-4 h-4 text-muted-foreground" />
            </div>
            <p className="text-lg font-bold text-foreground">{pendingItems.length}</p>
            <p className="text-xs text-muted-foreground">Pending</p>
          </Card>

          <Card className="p-4 text-center">
            <div className="w-8 h-8 mx-auto mb-2 bg-primary/20 rounded-full flex items-center justify-center">
              <RefreshCw className="w-4 h-4 text-primary" />
            </div>
            <p className="text-lg font-bold text-foreground">{syncingItems.length}</p>
            <p className="text-xs text-muted-foreground">Syncing</p>
          </Card>

          <Card className="p-4 text-center">
            <div className="w-8 h-8 mx-auto mb-2 bg-accent/20 rounded-full flex items-center justify-center">
              <Check className="w-4 h-4 text-accent" />
            </div>
            <p className="text-lg font-bold text-foreground">{syncedItems.length}</p>
            <p className="text-xs text-muted-foreground">Synced</p>
          </Card>
        </div>

        {/* Sync Actions */}
        {pendingItems.length > 0 && (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-foreground">सिंक करने के लिए तैयार</h3>
                <p className="text-sm text-muted-foreground">Ready to sync</p>
              </div>
              <Badge variant="secondary">{pendingItems.length} items</Badge>
            </div>

            <Button onClick={syncAll} disabled={!isOnline} className="w-full">
              <Upload className="w-4 h-4 mr-2" />
              सभी को सिंक करें • Sync All
            </Button>

            {!isOnline && (
              <p className="text-xs text-muted-foreground mt-2 text-center">
                इंटरनेट कनेक्शन की प्रतीक्षा में • Waiting for internet connection
              </p>
            )}
          </Card>
        )}

        {/* Sync Items List */}
        {syncItems.length > 0 && (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">सिंक आइटम • Sync Items</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowDetails(!showDetails)}>
                {showDetails ? "छुपाएं" : "विवरण देखें"}
              </Button>
            </div>

            {showDetails && (
              <div className="space-y-3">
                {syncItems.map((item) => (
                  <SyncItemCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </Card>
        )}

        {/* Offline Features */}
        <Card className="p-4 bg-muted">
          <h3 className="font-semibold text-foreground mb-3">ऑफलाइन सुविधाएं • Offline Features</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-start space-x-2">
              <Check className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
              <span className="text-muted-foreground">फॉर्म डेटा स्थानीय रूप से सेव • Form data saved locally</span>
            </div>
            <div className="flex items-start space-x-2">
              <Check className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
              <span className="text-muted-foreground">दस्तावेज़ फोटो ऑफलाइन कैप्चर • Document photos captured offline</span>
            </div>
            <div className="flex items-start space-x-2">
              <Check className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
              <span className="text-muted-foreground">ऑडियो रिकॉर्डिंग ऑफलाइन • Audio recording offline</span>
            </div>
            <div className="flex items-start space-x-2">
              <Check className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
              <span className="text-muted-foreground">SMS अपडेट उपलब्ध • SMS updates available</span>
            </div>
          </div>
        </Card>

        {/* SMS Backup */}
        <Card className="p-4 border-2 border-dashed border-accent/30">
          <div className="text-center space-y-3">
            <div className="w-12 h-12 mx-auto bg-accent/20 rounded-full flex items-center justify-center">
              <Download className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">SMS बैकअप</h3>
              <p className="text-sm text-muted-foreground">SMS Backup Service</p>
            </div>
            <p className="text-sm text-muted-foreground">
              इंटरनेट न होने पर SMS से अपडेट पाएं • Get updates via SMS when offline
            </p>
            <Button variant="outline" className="w-full bg-transparent">
              SMS सेवा चालू करें • Enable SMS Service
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
