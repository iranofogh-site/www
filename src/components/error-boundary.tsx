"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { AlertTriangle, RefreshCw } from "lucide-react"

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
}

interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ComponentType<{ error: Error; reset: () => void }>
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo)
  }

  reset = () => {
    this.setState({ hasError: false, error: undefined })
  }

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback

      if (FallbackComponent && this.state.error) {
        return <FallbackComponent error={this.state.error} reset={this.reset} />
      }

      return (
        <div className="flex min-h-screen flex-col items-center justify-center p-4">
          <div className="text-center space-y-4 max-w-md">
            <AlertTriangle className="h-16 w-16 text-destructive mx-auto" />
            <h1 className="text-2xl font-bold">خطایی رخ داده است</h1>
            <p className="text-muted-foreground">
              متأسفانه در حین اجرای برنامه خطایی پیش آمده است. لطفاً صفحه را تازه‌سازی کنید یا با پشتیبانی تماس بگیرید.
            </p>
            <div className="flex gap-2 justify-center">
              <Button onClick={this.reset} variant="outline">
                <RefreshCw className="ml-2 h-4 w-4" />
                تلاش دوباره
              </Button>
              <Button onClick={() => (window.location.href = "/")}>
                صفحه اصلی
              </Button>
            </div>
            {this.state.error && (
              <details className="text-left text-xs mt-4">
                <summary>جزئیات خطا</summary>
                <pre className="mt-2 p-2 bg-muted rounded overflow-auto">
                  {this.state.error.message}
                </pre>
              </details>
            )}
          </div>
        </div>
      )
    }

    return this.props.children
  }
}