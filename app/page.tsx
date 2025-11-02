import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">Quiz Master</h1>
        <p className="text-xl text-gray-600 mb-8">
          Test your knowledge with our interactive quiz platform. Challenge yourself and see how well you know the
          material!
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link href="/quiz">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
              Start Quiz
            </Button>
          </Link>
          <Link href="/admin">
            <Button size="lg" variant="outline">
              Admin Panel
            </Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
