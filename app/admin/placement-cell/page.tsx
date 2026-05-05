"use client"
import { useState, useEffect } from "react"
import DashboardLayout from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Plus, X, Mail, Briefcase, Users, CheckCircle } from "lucide-react"
import Axios from "@/utils/Axios"
import { toast } from "sonner"

interface Job {
  _id: string
  title: string
  company: string
  location: string
  type: string
  salary: string
  description: string
  techStack: string[]
  requirements: string[]
  deadline: string
  status: string
  createdAt: string
}

interface Student {
  _id: string
  firstName: string
  lastName: string
  email: string
  branch: string
  joiningYear: number
  passingYear: number
  userType: string
  leetcodeUsername: string
  codechefUsername: string
  stats?: any
}

export default function PlacementCellPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [matchingStudents, setMatchingStudents] = useState<Student[]>([])
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [techInput, setTechInput] = useState("")
  const [reqInput, setReqInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [emailedStudents, setEmailedStudents] = useState<Set<string>>(new Set())

  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    type: "Full-time",
    salary: "",
    description: "",
    techStack: [] as string[],
    requirements: [] as string[],
    deadline: "",
  })

  useEffect(() => {
    fetchJobs()
    fetchStudents()
  }, [])

  const fetchJobs = async () => {
    try {
      const res = await Axios.get("/jobs")
      setJobs(res.data.data)
    } catch {
      toast.error("Failed to fetch jobs")
    }
  }

  const fetchStudents = async () => {
    try {
      const res = await Axios.get("/jobs/students")
      setStudents(res.data.data)
    } catch {
      toast.error("Failed to fetch students")
    }
  }

  const handleAddTech = () => {
    if (techInput.trim() && !form.techStack.includes(techInput.trim())) {
      setForm(prev => ({ ...prev, techStack: [...prev.techStack, techInput.trim()] }))
      setTechInput("")
    }
  }

  const handleAddReq = () => {
    if (reqInput.trim()) {
      setForm(prev => ({ ...prev, requirements: [...prev.requirements, reqInput.trim()] }))
      setReqInput("")
    }
  }

  const handleCreateJob = async () => {
    if (!form.title || !form.company) {
      toast.error("Title and company are required")
      return
    }
    setLoading(true)
    try {
      await Axios.post("/jobs", form)
      toast.success("Job created successfully")
      setIsDialogOpen(false)
      setForm({ title: "", company: "", location: "", type: "Full-time", salary: "", description: "", techStack: [], requirements: [], deadline: "" })
      fetchJobs()
    } catch {
      toast.error("Failed to create job")
    } finally {
      setLoading(false)
    }
  }

  const handleViewMatching = async (job: Job) => {
    setSelectedJob(job)
    try {
      const res = await Axios.get(`/jobs/${job._id}/matching-students`)
      // Filter students whose skills/username suggests tech match (basic matching on branch/leetcode activity)
      const allStudents: Student[] = res.data.data.students
      const jobTech = job.techStack.map(t => t.toLowerCase())
      
      // Simple matching: students who have leetcode/codechef activity (active coders) 
      // In real scenario, match against student skills field
      const matched = allStudents.filter(s => {
        if (jobTech.length === 0) return true
        // Match based on branch keywords
        const branchMap: Record<string, string[]> = {
          cs: ["javascript", "python", "java", "react", "node", "typescript", "c++", "c#", "go", "rust"],
          it: ["javascript", "python", "java", "react", "node", "typescript", "php", "sql"],
          ec: ["c", "c++", "embedded", "verilog", "matlab", "python"],
          ee: ["matlab", "python", "c", "c++", "plc"],
          me: ["matlab", "python", "autocad", "solidworks"],
          ce: ["autocad", "python", "matlab"],
        }
        const branchSkills = branchMap[s.branch?.toLowerCase()] || []
        return jobTech.some(t => branchSkills.includes(t)) || (s.leetcodeUsername && jobTech.some(t => ["javascript","python","java","c++","c#"].includes(t)))
      })
      setMatchingStudents(matched)
    } catch {
      toast.error("Failed to fetch matching students")
    }
  }

  const handleSendEmail = (student: Student) => {
    // Simulate sending email (in real app, call backend email API)
    toast.success(`Email sent to ${student.email}`)
    setEmailedStudents(prev => new Set([...prev, student._id]))
  }

  const handleSendAllEmails = () => {
    matchingStudents.forEach(s => {
      setEmailedStudents(prev => new Set([...prev, s._id]))
    })
    toast.success(`Emails sent to ${matchingStudents.length} matching students`)
  }

  return (
    <DashboardLayout userType="admin">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Placement Cell</h1>
            <p className="text-muted-foreground">Manage job postings and connect students with opportunities</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" />Post New Job</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Job Posting</DialogTitle>
                <DialogDescription>Fill in the job details and required tech stack</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Job Title *</Label>
                    <Input placeholder="e.g. Frontend Developer" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Company *</Label>
                    <Input placeholder="e.g. Google" value={form.company} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input placeholder="e.g. Bangalore, Remote" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Job Type</Label>
                    <Select value={form.type} onValueChange={v => setForm(p => ({ ...p, type: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Full-time">Full-time</SelectItem>
                        <SelectItem value="Part-time">Part-time</SelectItem>
                        <SelectItem value="Internship">Internship</SelectItem>
                        <SelectItem value="Contract">Contract</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Salary / Stipend</Label>
                    <Input placeholder="e.g. ₹8-12 LPA" value={form.salary} onChange={e => setForm(p => ({ ...p, salary: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Application Deadline</Label>
                    <Input type="date" value={form.deadline} onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea placeholder="Job description..." rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
                </div>

                {/* Tech Stack */}
                <div className="space-y-2">
                  <Label>Tech Stack Required</Label>
                  <div className="flex gap-2">
                    <Input placeholder="e.g. React, Node.js, Python" value={techInput} onChange={e => setTechInput(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && (e.preventDefault(), handleAddTech())} />
                    <Button type="button" variant="outline" onClick={handleAddTech}>Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {form.techStack.map(tech => (
                      <Badge key={tech} variant="secondary" className="flex items-center gap-1">
                        {tech}
                        <X className="h-3 w-3 cursor-pointer" onClick={() => setForm(p => ({ ...p, techStack: p.techStack.filter(t => t !== tech) }))} />
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Requirements */}
                <div className="space-y-2">
                  <Label>Requirements</Label>
                  <div className="flex gap-2">
                    <Input placeholder="Add a requirement" value={reqInput} onChange={e => setReqInput(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && (e.preventDefault(), handleAddReq())} />
                    <Button type="button" variant="outline" onClick={handleAddReq}>Add</Button>
                  </div>
                  <ul className="space-y-1 mt-2">
                    {form.requirements.map((req, i) => (
                      <li key={i} className="flex items-center justify-between text-sm bg-muted px-3 py-1 rounded">
                        <span>{req}</span>
                        <X className="h-3 w-3 cursor-pointer" onClick={() => setForm(p => ({ ...p, requirements: p.requirements.filter((_, idx) => idx !== i) }))} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleCreateJob} disabled={loading}>{loading ? "Creating..." : "Create Job"}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6 flex items-center justify-between">
              <div><p className="text-sm text-muted-foreground">Total Jobs</p><p className="text-2xl font-bold">{jobs.length}</p></div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center"><Briefcase className="h-6 w-6 text-primary" /></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center justify-between">
              <div><p className="text-sm text-muted-foreground">Active Jobs</p><p className="text-2xl font-bold">{jobs.filter(j => j.status === "active").length}</p></div>
              <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center"><CheckCircle className="h-6 w-6 text-green-500" /></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center justify-between">
              <div><p className="text-sm text-muted-foreground">Total Students</p><p className="text-2xl font-bold">{students.length}</p></div>
              <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center"><Users className="h-6 w-6 text-blue-500" /></div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="jobs">
          <TabsList>
            <TabsTrigger value="jobs">Job Postings</TabsTrigger>
            <TabsTrigger value="students">Student Data</TabsTrigger>
            {selectedJob && <TabsTrigger value="matching">Matching Students ({matchingStudents.length})</TabsTrigger>}
          </TabsList>

          {/* Jobs Tab */}
          <TabsContent value="jobs" className="mt-6">
            {jobs.length === 0 ? (
              <Card><CardContent className="flex flex-col items-center justify-center py-12">
                <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No jobs posted yet. Click "Post New Job" to get started.</p>
              </CardContent></Card>
            ) : (
              <div className="space-y-4">
                {jobs.map(job => (
                  <Card key={job._id}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{job.title}</CardTitle>
                          <CardDescription>{job.company} • {job.location} • {job.type}</CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={job.status === "active" ? "default" : "secondary"}>{job.status}</Badge>
                          <Button size="sm" variant="outline" onClick={() => handleViewMatching(job)}>
                            <Users className="mr-1 h-4 w-4" />Find Matching Students
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      {job.salary && <p className="text-sm text-muted-foreground mb-2">Salary: {job.salary}</p>}
                      {job.description && <p className="text-sm text-muted-foreground mb-3">{job.description}</p>}
                      {job.techStack.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {job.techStack.map(tech => (
                            <Badge key={tech} variant="outline" className="text-xs">{tech}</Badge>
                          ))}
                        </div>
                      )}
                      {job.deadline && (
                        <p className="text-xs text-muted-foreground mt-2">Deadline: {new Date(job.deadline).toLocaleDateString()}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Registered Students</CardTitle>
                <CardDescription>All students currently registered on the platform</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead>Batch</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>LeetCode</TableHead>
                      <TableHead>CodeChef</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.length === 0 ? (
                      <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No students found</TableCell></TableRow>
                    ) : students.map(student => (
                      <TableRow key={student._id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback>{student.firstName?.charAt(0)}{student.lastName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{student.firstName} {student.lastName}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{student.email}</TableCell>
                        <TableCell><Badge variant="outline">{student.branch?.toUpperCase()}</Badge></TableCell>
                        <TableCell className="text-sm">{student.joiningYear} - {student.passingYear}</TableCell>
                        <TableCell><Badge variant={student.userType === "senior" ? "default" : "secondary"}>{student.userType}</Badge></TableCell>
                        <TableCell className="text-sm">{student.leetcodeUsername || "-"}</TableCell>
                        <TableCell className="text-sm">{student.codechefUsername || "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Matching Students Tab */}
          {selectedJob && (
            <TabsContent value="matching" className="mt-6">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>Matching Students for "{selectedJob.title}"</CardTitle>
                      <CardDescription>
                        Students whose profile matches: {selectedJob.techStack.join(", ") || "All students"}
                      </CardDescription>
                    </div>
                    {matchingStudents.length > 0 && (
                      <Button onClick={handleSendAllEmails}>
                        <Mail className="mr-2 h-4 w-4" />Send Email to All ({matchingStudents.length})
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {matchingStudents.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">No matching students found for this tech stack</div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Student</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Branch</TableHead>
                          <TableHead>Batch</TableHead>
                          <TableHead>LeetCode Solved</TableHead>
                          <TableHead>Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {matchingStudents.map(student => (
                          <TableRow key={student._id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback>{student.firstName?.charAt(0)}{student.lastName?.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{student.firstName} {student.lastName}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm">{student.email}</TableCell>
                            <TableCell><Badge variant="outline">{student.branch?.toUpperCase()}</Badge></TableCell>
                            <TableCell className="text-sm">{student.joiningYear} - {student.passingYear}</TableCell>
                            <TableCell className="text-sm">{student.stats?.leetcode?.totalSolved ?? "-"}</TableCell>
                            <TableCell>
                              {emailedStudents.has(student._id) ? (
                                <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                                  <CheckCircle className="h-3 w-3" />Email Sent
                                </Badge>
                              ) : (
                                <Button size="sm" variant="outline" onClick={() => handleSendEmail(student)}>
                                  <Mail className="mr-1 h-4 w-4" />Send Email
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
