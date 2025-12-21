import { useEffect, useState } from "react";
import * as React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui/tabs";
import { Button } from "./ui/button";
import AnnouncementManager from "./AnnouncementManager";
import EventsManager from "./EventsManager";
import FacultyManager from "./FacultyManager";
import {
  Megaphone,
  Calendar,
  Users,
  TrendingUp,
  FileText,
} from "lucide-react";
import { apiFetch } from "../api";


const colorVariants: Record<string, string> = {
  blue: "bg-blue-100 text-blue-600",
  green: "bg-green-100 text-green-600",
  purple: "bg-purple-100 text-purple-600",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    apiFetch("/api/admin/dashboard/summary")
      .then((response) => response.json())
      .then((data) => {
        setStats(data.stats);
      })
      .catch(() => console.error("Failed to load dashboard data"));
  }, []);

  const adminStats = [
    {
      title: "Active Announcements",
      value: stats?.announcements ?? 0,
      change: "+3 this week",
      icon: Megaphone,
      color: "blue",
    },
    {
      title: "Upcoming Events",
      value: stats?.events ?? 0,
      change: "All events confirmed",
      icon: Calendar,
      color: "green",
    },
    {
      title: "Faculty Profiles",
      value: stats?.faculty ?? 0,
      change: "5 pending updates",
      icon: Users,
      color: "purple",
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Manage university content and information
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {adminStats.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {stat.change}
                    </p>
                  </div>
                  <div
                    className={`p-3 rounded-lg ${colorVariants[stat.color]}`}
                  >
                    <IconComponent className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Content */}
      <Tabs defaultValue="announcements" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="announcements" className="flex items-center gap-2">
            <Megaphone className="w-4 h-4" />
            Announcements
          </TabsTrigger>
          <TabsTrigger value="events" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Events
          </TabsTrigger>
          <TabsTrigger value="faculty" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Faculty
          </TabsTrigger>
        </TabsList>

        <TabsContent value="announcements">
          <AnnouncementManager />
        </TabsContent>

        <TabsContent value="events">
          <EventsManager />
        </TabsContent>

        <TabsContent value="faculty">
          <FacultyManager />
        </TabsContent>
      </Tabs>

      {/* Quick Actions 
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <Button className="w-full justify-start" variant="outline">
          <FileText className="w-4 h-4 mr-2" />
          Create Announcement
        </Button>
        <Button className="w-full justify-start" variant="outline">
          <Users className="w-4 h-4 mr-2" />
          Add Faculty Member
        </Button>
        <Button className="w-full justify-start" variant="outline">
          <TrendingUp className="w-4 h-4 mr-2" />
          View Analytics
        </Button>
      </div>*/}
    </div>
  );
}
