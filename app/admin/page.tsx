"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowRight } from "lucide-react";

interface Quiz {
  _id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

export default function AdminPage() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleLogout = () => {
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    router.push("/login");
  };

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const res = await fetch("/api/quizzes");
        const data = await res.json();
        setQuizzes(data);
      } catch (err) {
        console.error("Failed to fetch quizzes:", err);
      }
    };
    fetchQuizzes();
  }, []);

  const handleOptionChange = (index: number, value: string) => {
    const updated = [...options];
    updated[index] = value;
    setOptions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (!question.trim() || options.some((opt) => !opt.trim())) {
      setMessage("All fields are required");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, options, correctAnswer }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Quiz added successfully!");
        setQuestion("");
        setOptions(["", "", "", ""]);
        setCorrectAnswer(0);
        setQuizzes((prev) => [...prev, data]);
      } else {
        setMessage(`${data.error || "Failed to add quiz"}`);
      }
    } catch (error) {
      console.error(error);
      setMessage("Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this quiz?")) return;

    try {
      const res = await fetch(`/api/quizzes/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (res.ok) {
        alert("Quiz deleted successfully");
        setQuizzes(quizzes.filter((q) => q._id !== id));
      } else {
        alert(`${data.error || "Failed to delete quiz"}`);
      }
    } catch (error) {
      console.error(error);
      alert("Network error");
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-[1500px] mx-auto">
        <h1 className="text-[35px] max-md:text-[25px] font-bold text-center py-4 ">Admin Dashboard</h1>
      </div>
      <div className="max-w-[1500px] mx-auto grid grid-cols-2 gap-8">
        <Card className="shadow-md border max-h-[500px]">
          <CardHeader>
            <CardTitle className="text-xl font-bold">Add New Quiz</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-[18px] font-medium">Question</label>
                <Input
                  placeholder="Enter your question"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div className="space-y-4">
                <label className="text-[18px] font-medium">Options</label>
                {options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-3 mt-[8px]">
                    <Input
                      placeholder={`Option ${i + 1}`}
                      value={opt}
                      onChange={(e) => handleOptionChange(i, e.target.value)}
                    />
                    <input
                      type="radio"
                      name="correct"
                      checked={correctAnswer === i}
                      onChange={() => setCorrectAnswer(i)}
                      className="w-4 h-4"
                    />
                    <span className="text-xs text-gray-500">Correct</span>
                  </div>
                ))}
              </div>
              <Button type="submit" className="w-1/2 ml-[25%] hover:bg-blue-500 cursor-pointer bg-blue-400" disabled={loading}>
                {loading ? "Adding..." : "Add Quiz"}
              </Button>
            </form>
          </CardContent>
        </Card>
        <section className="">
          <h2 className="text-xl font-semibold mb-3">Add Student</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const name = formData.get("name");
              const username = formData.get("username");
              const password = formData.get("password");

              const res = await fetch("/api/students", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, username, password }),
              });

              const data = await res.json();
              if (res.ok) alert("Student added successfully");
              else alert(data.error || "Error adding student");
            }}
            className="flex flex-col gap-3 max-w-md"
          >
            <input
              name="name"
              placeholder="Name"
              className="border p-2 rounded-xl"
              required
            />
            <input
              name="username"
              placeholder="Username"
              className="border p-2 rounded-xl"
              required
            />
            <input
              name="password"
              placeholder="Password"
              type="password"
              className="border p-2 rounded-xl"
              required
            />
            <button
              type="submit"
              className="bg-blue-400 hover:bg-blue-500 cursor-pointer text-white py-2 mt-2 w-1/2 m-auto rounded-xl"
            >
              Add Student
            </button>
          </form>
        </section>
      </div>
      <div className="absolute bottom-10 right-10">
        <Button onClick={handleLogout} className="bg-blue-400 hover:bg-blue-500 cursor-pointer">
          Logout <ArrowRight/>
        </Button>
      </div>
    </main>
  );
}
