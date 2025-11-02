"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import Link from "next/link"

interface Quiz {
  _id: string
  question: string
  options: string[]
  correctAnswer: number
}

export default function AdminPage() {
  const [question, setQuestion] = useState("")
  const [options, setOptions] = useState(["", "", "", ""])
  const [correctAnswer, setCorrectAnswer] = useState(0)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null)
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [refresh, setRefresh] = useState(false)

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const res = await fetch("/api/quizzes")
        const data = await res.json()
        setQuizzes(data)
      } catch (error) {
        console.error("Failed to load quizzes:", error)
      }
    }
    fetchQuizzes()
  }, [refresh])

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    if (!question.trim() || options.some((opt) => !opt.trim())) {
      setMessage({ text: "All fields are required", type: "error" })
      setLoading(false)
      return
    }

    try {
      const response = await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, options, correctAnswer }),
      })
      const data = await response.json()

      if (response.ok) {
        setMessage({ text: "Quiz added successfully!", type: "success" })
        setQuestion("")
        setOptions(["", "", "", ""])
        setCorrectAnswer(0)
        setRefresh(!refresh)
      } else {
        setMessage({ text: data.error || "Failed to add quiz", type: "error" })
      }
    } catch (error) {
      console.error("Error adding quiz:", error)
      setMessage({ text: "Network error", type: "error" })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this quiz?")) return

    try {
      const res = await fetch(`/api/quizzes/${id}`, { method: "DELETE" })

      if (res.ok) {
        alert("Quiz deleted successfully ✅")
        setQuizzes(quizzes.filter((quiz) => quiz._id !== id))
      } else {
        const data = await res.json()
        alert(`❌ ${data.error || "Failed to delete quiz"}`)
      }
    } catch (error) {
      console.error("Error deleting quiz:", error)
      alert("Network error ⚠️")
    }
  }


  return (
    <main className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-[1280px] mx-auto space-y-10">
        <Link href="/">
          <Button variant="ghost">← Back to Home</Button>
        </Link>
        <div className="flex gap-5 justify-between">
          <Card className="w-1/2 max-h-[65vh]">
            <CardHeader>
              <CardTitle>Admin Panel</CardTitle>
              <CardDescription>Add new quiz questions to the database</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Question</label>
                  <Input
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Enter your question"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium">Answer Options</label>
                  {options.map((option, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={option}
                        onChange={(e) => handleOptionChange(index, e.target.value)}
                        placeholder={`Option ${index + 1}`}
                      />
                      <input
                        type="radio"
                        name="correctAnswer"
                        checked={correctAnswer === index}
                        onChange={() => setCorrectAnswer(index)}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="text-sm text-gray-500">Correct</span>
                    </div>
                  ))}
                </div>

                {message && (
                  <div
                    className={`p-3 rounded-md text-sm font-medium ${message.type === "success"
                        ? "bg-green-100 text-green-800 border border-green-300"
                        : "bg-red-100 text-red-800 border border-red-300"
                      }`}
                  >
                    {message.text}
                  </div>
                )}

                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? "Adding..." : "Add Quiz Question"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="w-1/2 bg-amber-100 max-h-[90vh] overflow-y-scroll">
            <div className="fixed p-4 w-[627px] bg-amber-50">
              <p>Existing Quizzes</p>
              <p>Manage and delete existing questions</p>
            </div>
            <CardContent className="mt-[100px]">
              {quizzes.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No quizzes found.</p>
              ) : (
                <ul className="space-y-4">
                  {quizzes.map((quiz) => (
                    <li
                      key={quiz._id}
                      className="p-4 border rounded-lg flex justify-between items-start bg-white hover:shadow-md transition"
                    >
                      <div>
                        <p className="font-medium">{quiz.question}</p>
                        <ul className="list-disc ml-5 mt-2 text-sm text-gray-600">
                          {quiz.options.map((opt, i) => (
                            <li
                              key={i}
                              className={i === quiz.correctAnswer ? "font-semibold text-green-700" : ""}
                            >
                              {opt}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(quiz._id)}
                      >
                        Delete
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </div>
        </div>
      </div>
    </main>
  )
}
