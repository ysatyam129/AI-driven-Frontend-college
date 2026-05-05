"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Trophy, Code, Star, TrendingUp, RefreshCw } from "lucide-react"
import Axios from "@/utils/Axios"
import { useToast } from "@/components/ui/use-toast"

export default function CodingStatsDashboard() {
  const { toast } = useToast()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [usernames, setUsernames] = useState({
    leetcode: "",
    codechef: ""
  })

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await Axios.get('/coding-stats/my-stats')
      setStats(response.data.data)
      setUsernames({
        leetcode: response.data.data.leetcodeUsername || "",
        codechef: response.data.data.codechefUsername || ""
      })
    } catch (error) {
      console.error("Failed to fetch stats:", error)
    }
  }

  const updateUsernames = async () => {
    setLoading(true)
    try {
      await Axios.post('/coding-stats/update-usernames', {
        leetcodeUsername: usernames.leetcode,
        codechefUsername: usernames.codechef
      })
      
      if (usernames.leetcode) {
        await Axios.get(`/coding-stats/leetcode/${usernames.leetcode}`)
      }
      if (usernames.codechef) {
        await Axios.get(`/coding-stats/codechef/${usernames.codechef}`)
      }
      
      await fetchStats()
      toast({
        title: "Success",
        description: "Coding stats updated successfully!"
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update stats",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const refreshStats = async () => {
    if (!stats?.leetcodeUsername && !stats?.codechefUsername) return
    
    setLoading(true)
    try {
      if (stats.leetcodeUsername) {
        await Axios.get(`/coding-stats/leetcode/${stats.leetcodeUsername}`)
      }
      if (stats.codechefUsername) {
        await Axios.get(`/coding-stats/codechef/${stats.codechefUsername}`)
      }
      await fetchStats()
      toast({
        title: "Success",
        description: "Stats refreshed successfully!"
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to refresh stats",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Coding Stats</h2>
        <Button onClick={refreshStats} disabled={loading} variant="outline">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Username Setup */}
      <Card>
        <CardHeader>
          <CardTitle>Setup Your Profiles</CardTitle>
          <CardDescription>Add your LeetCode and CodeChef usernames to track your progress</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="leetcode">LeetCode Username</Label>
              <Input
                id="leetcode"
                placeholder="your-leetcode-username"
                value={usernames.leetcode}
                onChange={(e) => setUsernames(prev => ({ ...prev, leetcode: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="codechef">CodeChef Username</Label>
              <Input
                id="codechef"
                placeholder="your-codechef-username"
                value={usernames.codechef}
                onChange={(e) => setUsernames(prev => ({ ...prev, codechef: e.target.value }))}
              />
            </div>
          </div>
          <Button onClick={updateUsernames} disabled={loading} className="w-full">
            {loading ? "Updating..." : "Update & Fetch Stats"}
          </Button>
        </CardContent>
      </Card>

      {/* Stats Display */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* LeetCode Stats */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">LeetCode Progress</CardTitle>
              <Code className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{stats.stats?.leetcode?.totalSolved || 0}</span>
                  <Badge variant="secondary">Problems Solved</Badge>
                </div>
                
                {stats.stats?.leetcode?.ranking && (
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm">Rank: {stats.stats.leetcode.ranking.toLocaleString()}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Easy: {stats.stats?.leetcode?.easySolved || 0}</span>
                    <span className="text-green-600">●</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Medium: {stats.stats?.leetcode?.mediumSolved || 0}</span>
                    <span className="text-yellow-600">●</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Hard: {stats.stats?.leetcode?.hardSolved || 0}</span>
                    <span className="text-red-600">●</span>
                  </div>
                </div>

                <Progress 
                  value={(stats.stats?.leetcode?.totalSolved || 0) / 30 * 100} 
                  className="h-2"
                />
              </div>
            </CardContent>
          </Card>

          {/* CodeChef Stats */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">CodeChef Progress</CardTitle>
              <Star className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{stats.stats?.codechef?.problemsSolved || 0}</span>
                  <Badge variant="secondary">Problems Solved</Badge>
                </div>

                {stats.stats?.codechef?.rating && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Rating: {stats.stats.codechef.rating}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Trophy className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm">Highest: {stats.stats.codechef.highestRating}</span>
                    </div>
                  </div>
                )}

                {stats.stats?.codechef?.stars && (
                  <div className="flex items-center gap-1">
                    {Array.from({ length: parseInt(stats.stats.codechef.stars) || 0 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                    <span className="ml-2 text-sm">{stats.stats.codechef.stars} Star</span>
                  </div>
                )}

                <Progress 
                  value={(stats.stats?.codechef?.problemsSolved || 0) / 50 * 100} 
                  className="h-2"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {stats?.lastUpdated && (
        <p className="text-sm text-muted-foreground text-center">
          Last updated: {new Date(stats.lastUpdated).toLocaleString()}
        </p>
      )}
    </div>
  )
}