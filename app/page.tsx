import Link from "next/link"

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center text-center p-6">
      <h1 className="text-5xl font-bold mb-6">Quiz Master</h1>
      <p className="text-lg mb-8 text-gray-600">Log in to start or manage quizzes.</p>
      <div className="flex gap-4">
        <Link href="/student/login" className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700">
          Student Login
        </Link>
        <Link href="/login" className="bg-gray-600 text-white px-6 py-3 rounded hover:bg-gray-700">
          Admin Login
        </Link>
      </div>
    </main>
  )
}
