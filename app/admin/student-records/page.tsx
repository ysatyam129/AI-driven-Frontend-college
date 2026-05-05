"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart3, Search, Users, Code, Trophy } from "lucide-react"
import Axios from "@/utils/Axios"

interface Student {
  _id: string
  firstName: string
  lastName: string
  email: string
  branch: string
  joiningYear: number
  passingYear: number
  userType: string
  rollNumber: string
  leetcodeUsername: string
  codechefUsername: string
  stats: {
    leetcode: { totalSolved: number; easySolved: number; mediumSolved: number; hardSolved: number; ranking: number }
    codechef: { stars: string; rating: number; highestRating: number; problemsSolved: number }
  }
}

const branchLabel: Record<string, string> = {
  cs: "Computer Science", it: "Information Technology",
  ec: "Electronics & Comm", ee: "Electrical", me: "Mechanical", ce: "Civil"
}

export default function StudentRecordsPage() {
  const router = useRouter()
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterBranch, setFilterBranch] = useState("all")
  const [filterType, setFilterType] = useState("all")

  useEffect(() => {
    Axios.get("/admin/students")
      .then(res => setStudents(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = students.filter(s => {
    const name = `${s.firstName} ${s.lastName}`.toLowerCase()
    const matchSearch = name.includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNumber?.toLowerCase().includes(search.toLowerCase())
    const matchBranch = filterBranch === "all" || s.branch === filterBranch
    const matchType = filterType === "all" || s.userType === filterType
    return matchSearch && matchBranch && matchType
  })

  // Stats
  const totalLeetcode = students.reduce((a, s) => a + (s.stats?.leetcode?.totalSolved || 0), 0)
  const totalCodechef = students.reduce((a, s) => a + (s.stats?.codechef?.problemsSolved || 0), 0)
  const avgLeetcode = students.length ? Math.round(totalLeetcode / students.length) : 0

  // Branch distribution
  const branchDist = students.reduce((acc, s) => {
    acc[s.branch] = (acc[s.branch] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return (
    <DashboardLayout userType="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Student Records</h1>
          <p className="text-muted-foreground">Real-time student data from database</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold">{students.length}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Seniors / Alumni</p>
                <p className="text-2xl font-bold">{students.filter(s => s.userType === "senior").length}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                <Trophy className="h-6 w-6 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg LeetCode Solved</p>
                <p className="text-2xl font-bold">{avgLeetcode}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-orange-500/10 flex items-center justify-center">
                <Code className="h-6 w-6 text-orange-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">With Coding Profiles</p>
                <p className="text-2xl font-bold">{students.filter(s => s.leetcodeUsername || s.codechefUsername).length}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="students">
          <TabsList>
            <TabsTrigger value="students">All Students</TabsTrigger>
            <TabsTrigger value="branch">Branch Distribution</TabsTrigger>
          </TabsList>

          <TabsContent value="students" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Student List</CardTitle>
                <CardDescription>Click on a student to view full profile, coding stats & academic records</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Filters */}
                <div className="flex flex-col md:flex-row gap-3 mb-6">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search by name, email, roll number..." className="pl-8"
                      value={search} onChange={e => setSearch(e.target.value)} />
                  </div>
                  <Select value={filterBranch} onValueChange={setFilterBranch}>
                    <SelectTrigger className="w-[180px]"><SelectValue placeholder="Branch" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Branches</SelectItem>
                      {Object.entries(branchLabel).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-[160px]"><SelectValue placeholder="Type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="student">Current Student</SelectItem>
                      <SelectItem value="senior">Senior / Alumni</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {loading ? (
                  <div className="text-center py-12 text-muted-foreground">Loading students...</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Roll No.</TableHead>
                        <TableHead>Branch</TableHead>
                        <TableHead>Batch</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>LeetCode</TableHead>
                        <TableHead>CodeChef</TableHead>
                        <TableHead>Problems Solved</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                            {students.length === 0 ? "No students registered yet" : "No students match your filters"}
                          </TableCell>
                        </TableRow>
                      ) : filtered.map(student => (
                        <TableRow key={student._id} className="cursor-pointer hover:bg-muted/50"
                          onClick={() => router.push(`/admin/student-records/${student._id}`)}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="text-xs">
                                  {student.firstName?.charAt(0)}{student.lastName?.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{student.firstName} {student.lastName}</p>
                                <p className="text-xs text-muted-foreground">{student.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">{student.rollNumber || "—"}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{branchLabel[student.branch] || student.branch?.toUpperCase()}</Badge>
                          </TableCell>
                          <TableCell className="text-sm">{student.joiningYear} – {student.passingYear}</TableCell>
                          <TableCell>
                            <Badge variant={student.userType === "senior" ? "default" : "secondary"}>
                              {student.userType === "senior" ? "Senior" : "Student"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">{student.leetcodeUsername || "—"}</TableCell>
                          <TableCell className="text-sm">{student.codechefUsername || "—"}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <span className="text-orange-600 font-medium">{student.stats?.leetcode?.totalSolved || 0}</span>
                              <span className="text-muted-foreground"> LC / </span>
                              <span className="text-blue-600 font-medium">{student.stats?.codechef?.problemsSolved || 0}</span>
                              <span className="text-muted-foreground"> CC</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="branch" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Branch Distribution</CardTitle>
                <CardDescription>Students per branch from DB</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(branchDist).map(([branch, count]) => (
                    <div key={branch}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{branchLabel[branch] || branch.toUpperCase()}</span>
                        <span className="font-medium">{count} students</span>
                      </div>
                      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full"
                          style={{ width: `${students.length ? (count / students.length) * 100 : 0}%` }} />
                      </div>
                    </div>
                  ))}
                  {Object.keys(branchDist).length === 0 && (
                    <p className="text-center text-muted-foreground py-4">No data available</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
