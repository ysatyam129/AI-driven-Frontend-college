"use client"
import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Trophy, Code, BookOpen, User, Star, TrendingUp } from "lucide-react"
import Axios from "@/utils/Axios"

interface StudentDetail {
  student: {
    _id: string
    firstName: string
    lastName: string
    email: string
    branch: string
    joiningYear: number
    passingYear: number
    userType: string
    rollNumber: string
    bio: string
    phone: string
    location: string
    socialLinks: { github: string; linkedin: string; twitter: string }
    leetcodeUsername: string
    codechefUsername: string
    stats: {
      leetcode: { totalSolved: number; easySolved: number; mediumSolved: number; hardSolved: number; ranking: number }
      codechef: { stars: string; rating: number; highestRating: number; problemsSolved: number }
    }
    lastUpdated: string
  }
  academicRecords: {
    _id: string
    documentType: string
    year: number
    semester: number
    documentUrl: string
    verificationStatus: string
    parsedData: {
      sgpa: number
      cgpa: number
      courses: { code: string; name: string; credits: number; grade: string; points: number }[]
    }
    createdAt: string
  }[]
  schoolRecord: {
    tenth: { board: string; year: number; percentage: number; subjects: { name: string; marks: number }[]; verificationStatus: string }
    twelfth: { board: string; year: number; percentage: number; subjects: { name: string; marks: number }[]; verificationStatus: string }
  } | null
}

const branchLabel: Record<string, string> = {
  cs: "Computer Science", it: "Information Technology",
  ec: "Electronics & Comm", ee: "Electrical", me: "Mechanical", ce: "Civil"
}

const gradeColor = (grade: string) => {
  if (["A+", "A"].includes(grade)) return "bg-green-100 text-green-800"
  if (["A-", "B+"].includes(grade)) return "bg-blue-100 text-blue-800"
  if (["B", "B-"].includes(grade)) return "bg-yellow-100 text-yellow-800"
  return "bg-red-100 text-red-800"
}

export default function StudentDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [data, setData] = useState<StudentDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    Axios.get(`/admin/students/${id}`)
      .then(res => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <DashboardLayout userType="admin">
      <div className="flex items-center justify-center h-64 text-muted-foreground">Loading student data...</div>
    </DashboardLayout>
  )

  if (!data) return (
    <DashboardLayout userType="admin">
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-muted-foreground">Student not found</p>
        <Button variant="outline" onClick={() => router.back()}><ArrowLeft className="mr-2 h-4 w-4" />Go Back</Button>
      </div>
    </DashboardLayout>
  )

  const { student, academicRecords, schoolRecord } = data
  const lc = student.stats?.leetcode
  const cc = student.stats?.codechef

  // Latest CGPA from most recent academic record
  const latestRecord = academicRecords.length > 0
    ? academicRecords.reduce((a, b) => (a.year > b.year || (a.year === b.year && a.semester > b.semester)) ? a : b)
    : null

  return (
    <DashboardLayout userType="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{student.firstName} {student.lastName}</h1>
            <p className="text-muted-foreground">{student.email} • {student.rollNumber}</p>
          </div>
        </div>

        {/* Profile Summary Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="text-2xl">
                  {student.firstName?.charAt(0)}{student.lastName?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Branch</p>
                  <p className="font-medium">{branchLabel[student.branch] || student.branch?.toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Batch</p>
                  <p className="font-medium">{student.joiningYear} – {student.passingYear}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Type</p>
                  <Badge variant={student.userType === "senior" ? "default" : "secondary"}>
                    {student.userType === "senior" ? "Senior / Alumni" : "Current Student"}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Latest CGPA</p>
                  <p className="font-medium text-lg">
                    {latestRecord?.parsedData?.cgpa ? latestRecord.parsedData.cgpa.toFixed(2) : "—"}
                  </p>
                </div>
                {student.phone && <div><p className="text-xs text-muted-foreground">Phone</p><p className="font-medium">{student.phone}</p></div>}
                {student.location && <div><p className="text-xs text-muted-foreground">Location</p><p className="font-medium">{student.location}</p></div>}
                {student.socialLinks?.github && <div><p className="text-xs text-muted-foreground">GitHub</p><p className="font-medium text-sm truncate">{student.socialLinks.github}</p></div>}
                {student.socialLinks?.linkedin && <div><p className="text-xs text-muted-foreground">LinkedIn</p><p className="font-medium text-sm truncate">{student.socialLinks.linkedin}</p></div>}
              </div>
            </div>
            {student.bio && <p className="mt-4 text-sm text-muted-foreground border-t pt-4">{student.bio}</p>}
          </CardContent>
        </Card>

        <Tabs defaultValue="coding">
          <TabsList>
            <TabsTrigger value="coding"><Code className="mr-2 h-4 w-4" />Coding Stats</TabsTrigger>
            <TabsTrigger value="academic"><BookOpen className="mr-2 h-4 w-4" />Academic Records</TabsTrigger>
            <TabsTrigger value="school"><User className="mr-2 h-4 w-4" />School Records</TabsTrigger>
          </TabsList>

          {/* ── CODING STATS ── */}
          <TabsContent value="coding" className="mt-6 space-y-6">
            {!student.leetcodeUsername && !student.codechefUsername ? (
              <Card><CardContent className="py-12 text-center text-muted-foreground">
                Student has not linked any coding profiles yet.
              </CardContent></Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* LeetCode */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div>
                      <CardTitle className="text-base">LeetCode</CardTitle>
                      {student.leetcodeUsername && (
                        <CardDescription>@{student.leetcodeUsername}</CardDescription>
                      )}
                    </div>
                    <Code className="h-5 w-5 text-orange-500" />
                  </CardHeader>
                  <CardContent>
                    {!student.leetcodeUsername ? (
                      <p className="text-sm text-muted-foreground">No LeetCode profile linked</p>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-3xl font-bold">{lc?.totalSolved || 0}</span>
                          <Badge variant="secondary">Problems Solved</Badge>
                        </div>
                        {lc?.ranking && (
                          <div className="flex items-center gap-2 text-sm">
                            <Trophy className="h-4 w-4 text-yellow-500" />
                            <span>Global Rank: <strong>{lc.ranking.toLocaleString()}</strong></span>
                          </div>
                        )}
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-green-600">Easy</span>
                            <span>{lc?.easySolved || 0}</span>
                          </div>
                          <Progress value={lc?.totalSolved ? ((lc.easySolved || 0) / lc.totalSolved) * 100 : 0} className="h-1.5" />
                          <div className="flex justify-between text-sm">
                            <span className="text-yellow-600">Medium</span>
                            <span>{lc?.mediumSolved || 0}</span>
                          </div>
                          <Progress value={lc?.totalSolved ? ((lc.mediumSolved || 0) / lc.totalSolved) * 100 : 0} className="h-1.5" />
                          <div className="flex justify-between text-sm">
                            <span className="text-red-600">Hard</span>
                            <span>{lc?.hardSolved || 0}</span>
                          </div>
                          <Progress value={lc?.totalSolved ? ((lc.hardSolved || 0) / lc.totalSolved) * 100 : 0} className="h-1.5" />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* CodeChef */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div>
                      <CardTitle className="text-base">CodeChef</CardTitle>
                      {student.codechefUsername && (
                        <CardDescription>@{student.codechefUsername}</CardDescription>
                      )}
                    </div>
                    <Star className="h-5 w-5 text-blue-500" />
                  </CardHeader>
                  <CardContent>
                    {!student.codechefUsername ? (
                      <p className="text-sm text-muted-foreground">No CodeChef profile linked</p>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-3xl font-bold">{cc?.problemsSolved || 0}</span>
                          <Badge variant="secondary">Problems Solved</Badge>
                        </div>
                        {cc?.rating && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                              <TrendingUp className="h-4 w-4 text-green-500" />
                              <span>Current Rating: <strong>{cc.rating}</strong></span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Trophy className="h-4 w-4 text-yellow-500" />
                              <span>Highest Rating: <strong>{cc.highestRating}</strong></span>
                            </div>
                          </div>
                        )}
                        {cc?.stars && (
                          <div className="flex items-center gap-1">
                            {Array.from({ length: parseInt(cc.stars) || 0 }).map((_, i) => (
                              <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            ))}
                            <span className="ml-1 text-sm font-medium">{cc.stars} Star</span>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
            {student.lastUpdated && (
              <p className="text-xs text-muted-foreground text-center">
                Stats last updated: {new Date(student.lastUpdated).toLocaleString()}
              </p>
            )}
          </TabsContent>

          {/* ── ACADEMIC RECORDS ── */}
          <TabsContent value="academic" className="mt-6 space-y-4">
            {academicRecords.length === 0 ? (
              <Card><CardContent className="py-12 text-center text-muted-foreground">
                No academic records uploaded yet.
              </CardContent></Card>
            ) : academicRecords.map(record => (
              <Card key={record._id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base capitalize">
                        {record.documentType} — Year {record.year}, Semester {record.semester}
                      </CardTitle>
                      <CardDescription>Uploaded on {new Date(record.createdAt).toLocaleDateString()}</CardDescription>
                    </div>
                    <div className="flex items-center gap-3">
                      {record.parsedData?.sgpa > 0 && (
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground">SGPA</p>
                          <p className="text-xl font-bold">{record.parsedData.sgpa.toFixed(2)}</p>
                        </div>
                      )}
                      {record.parsedData?.cgpa > 0 && (
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground">CGPA</p>
                          <p className="text-xl font-bold">{record.parsedData.cgpa.toFixed(2)}</p>
                        </div>
                      )}
                      <Badge variant={
                        record.verificationStatus === "verified" ? "default" :
                        record.verificationStatus === "rejected" ? "destructive" : "secondary"
                      }>
                        {record.verificationStatus}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                {record.parsedData?.courses?.length > 0 && (
                  <CardContent className="pt-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Code</TableHead>
                          <TableHead>Course Name</TableHead>
                          <TableHead>Credits</TableHead>
                          <TableHead>Grade</TableHead>
                          <TableHead>Points</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {record.parsedData.courses.map((course, i) => (
                          <TableRow key={i}>
                            <TableCell className="font-mono text-sm">{course.code}</TableCell>
                            <TableCell>{course.name}</TableCell>
                            <TableCell>{course.credits}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className={gradeColor(course.grade)}>
                                {course.grade}
                              </Badge>
                            </TableCell>
                            <TableCell>{course.points}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                )}
              </Card>
            ))}
          </TabsContent>

          {/* ── SCHOOL RECORDS ── */}
          <TabsContent value="school" className="mt-6 space-y-4">
            {!schoolRecord ? (
              <Card><CardContent className="py-12 text-center text-muted-foreground">
                No school records uploaded yet.
              </CardContent></Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 10th */}
                {schoolRecord.tenth && (
                  <Card>
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <CardTitle>10th Standard</CardTitle>
                        <Badge variant={schoolRecord.tenth.verificationStatus === "verified" ? "default" : "secondary"}>
                          {schoolRecord.tenth.verificationStatus}
                        </Badge>
                      </div>
                      <CardDescription>{schoolRecord.tenth.board} • {schoolRecord.tenth.year}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center mb-4">
                        <p className="text-4xl font-bold">{schoolRecord.tenth.percentage?.toFixed(1)}%</p>
                        <p className="text-sm text-muted-foreground">Overall Percentage</p>
                      </div>
                      {schoolRecord.tenth.subjects?.length > 0 && (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Subject</TableHead>
                              <TableHead>Marks</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {schoolRecord.tenth.subjects.map((sub, i) => (
                              <TableRow key={i}>
                                <TableCell>{sub.name}</TableCell>
                                <TableCell className="font-medium">{sub.marks}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* 12th */}
                {schoolRecord.twelfth && (
                  <Card>
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <CardTitle>12th Standard</CardTitle>
                        <Badge variant={schoolRecord.twelfth.verificationStatus === "verified" ? "default" : "secondary"}>
                          {schoolRecord.twelfth.verificationStatus}
                        </Badge>
                      </div>
                      <CardDescription>{schoolRecord.twelfth.board} • {schoolRecord.twelfth.year}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center mb-4">
                        <p className="text-4xl font-bold">{schoolRecord.twelfth.percentage?.toFixed(1)}%</p>
                        <p className="text-sm text-muted-foreground">Overall Percentage</p>
                      </div>
                      {schoolRecord.twelfth.subjects?.length > 0 && (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Subject</TableHead>
                              <TableHead>Marks</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {schoolRecord.twelfth.subjects.map((sub, i) => (
                              <TableRow key={i}>
                                <TableCell>{sub.name}</TableCell>
                                <TableCell className="font-medium">{sub.marks}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
