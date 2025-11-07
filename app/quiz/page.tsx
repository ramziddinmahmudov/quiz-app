"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, ArrowRight } from "lucide-react"

interface Quiz {
  _id: string
  question: string
  options: string[]
  correctAnswer: number
}

interface RandomizedQuiz extends Quiz {
  shuffledAnswers: string[]
  correctIndex: number
}

export default function QuizPage() {
  const router = useRouter()
  const [quizzes, setQuizzes] = useState<RandomizedQuiz[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [showResults, setShowResults] = useState(false)
  const [loading, setLoading] = useState(true)
  const [answered, setAnswered] = useState<(number | null)[]>([])

  const handleLogout = () => {
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    router.push("/student/login")
  }

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const response = await fetch("/api/quizzes")
        const data: Quiz[] = await response.json()

        const shuffledQuestions = [...data].sort(() => Math.random() - 0.5)

        const randomized = shuffledQuestions.map((quiz) => {
          const answers = [...quiz.options]
          const correctAnswer = answers[quiz.correctAnswer]

          for (let i = answers.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
            ;[answers[i], answers[j]] = [answers[j], answers[i]]
          }

          return {
            ...quiz,
            shuffledAnswers: answers,
            correctIndex: answers.indexOf(correctAnswer),
          }
        })

        setQuizzes(randomized)
        setAnswered(new Array(randomized.length).fill(null))
      } catch (error) {
        console.error("Failed to fetch quizzes:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchQuizzes()
  }, [])

  const handleNext = () => {
    const currentQuiz = quizzes[currentIndex]
    const newAnswered = [...answered]
    newAnswered[currentIndex] = selectedAnswer
    setAnswered(newAnswered)

    const isCorrect = selectedAnswer === currentQuiz.correctIndex
    const nextScore = isCorrect ? score + 1 : score
    if (isCorrect) {
      setScore((s) => s + 1)
    }

    if (currentIndex < quizzes.length - 1) {
      setCurrentIndex((i) => i + 1)
      setSelectedAnswer(newAnswered[currentIndex + 1])
    } else {
      // finished: send result then show results
      fetch("/api/notify/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score: nextScore, total: quizzes.length }),
      }).catch(() => {})
      setShowResults(true)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-pulse h-4 w-48 bg-gray-200 rounded mb-4" />
          <p className="text-gray-600">Loading quiz...</p>
        </div>
      </main>
    )
  }

  if (quizzes.length === 0) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>No Quizzes Available</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button className="w-full">Back to Home</Button>
            </Link>
          </CardContent>
        </Card>
      </main>
    )
  }

  if (showResults) {
    const percentage = Math.round((score / quizzes.length) * 100)
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full">
          <Card className="overflow-hidden">
            <div className="p-6 text-white">
              <h3 className="text-2xl font-bold text-center">Natija</h3>
              <p className="text-center mt-2 text-sm opacity-90">Sizning natijangiz</p>
            </div>
            <CardContent className="p-6 text-center space-y-4">
              <div className="flex items-center justify-center">
                <div className="rounded-full bg-white shadow-lg w-32 h-32 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-blue-600">{percentage}%</span>
                  <span className="text-xs text-gray-500">
                    {score} / {quizzes.length}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <Link href="/">
                  <Button variant="outline" className="w-full">
                    Back to Home
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    )
  }

  const currentQuiz = quizzes[currentIndex]

  return (
    <div className="bg-gray-50 h-screen">
      <div className="p-6">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link href="/">
              <Button variant="ghost"><ArrowLeft/> Home</Button>
            </Link>
            <div className="text-sm text-gray-600">
              Score: <span className="font-medium">{score}</span>
            </div>
          </div>

          <div className="bg-white shadow-lg rounded-2xl overflow-hidden">
            {/* HEADER (progress chizig‘i olib tashlandi) */}
            <div className="p-5 border-b">
              <h2 className="text-lg font-semibold">
                Savol {currentIndex + 1} / {quizzes.length}
              </h2>
              <p className="text-sm text-gray-500 mt-1">{currentQuiz.question}</p>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 gap-3">
                {currentQuiz.shuffledAnswers.map((answer, index) => {
                  const letter = String.fromCharCode(65 + index)
                  const isSelected = selectedAnswer === index
                  return (
                    <button
                      key={index}
                      onClick={() => setSelectedAnswer(index)}
                      className={`w-full p-4 rounded-xl border transition flex items-start gap-4 text-left shadow-sm hover:shadow-md ${
                        isSelected
                          ? "bg-blue-50 border-blue-300 ring-2 ring-blue-200"
                          : "bg-white border-gray-100"
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold ${
                          isSelected ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {letter}
                      </div>
                      <p className="text-sm leading-6">{answer}</p>
                    </button>
                  )
                })}
              </div>

              <div className="mt-6">
                <Button
                  onClick={handleNext}
                  disabled={selectedAnswer === null}
                  className="w-full"
                >
                  {currentIndex === quizzes.length - 1 ? "Yakunlash" : "Keyingi savol"}
                </Button>
              </div>

              <div className="mt-8 flex items-center justify-center flex-wrap gap-2">
                {quizzes.map((_, index) => {
                  const isCurrent = index === currentIndex
                  const isAnswered = answered[index] !== null

                  return (
                    <button
                      key={index}
                      onClick={() => {
                        setCurrentIndex(index)
                        setSelectedAnswer(answered[index])
                      }}
                      className={`w-9 h-9 rounded-full text-sm font-semibold transition ${
                        isCurrent
                          ? "bg-blue-600 text-white shadow-md"
                          : isAnswered
                          ? "bg-gray-300 text-gray-800"
                          : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                      }`}
                    >
                      {index + 1}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute right-4 bottom-2 flex gap-2">
        <Button onClick={handleLogout} className="bg-blue-400 hover:bg-blue-500 cursor-pointer">Logout <ArrowRight/></Button>
      </div>
    </div>
  )
}
