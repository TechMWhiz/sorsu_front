import * as React from "react";
import { useState, useEffect, useCallback, useMemo } from "react";
import { apiFetch } from "../api";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Plus, Edit, Trash2, Mail, Phone, MapPin, GraduationCap, Award, Search, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface Faculty {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  office: string;
  department: string;
  title: string;
  status: string;
  bio: string;
  specializations: string[];
  education: string[];
  awards: string[];
  profileImage?: string;
  officeHours: string;
  website?: string;
}

const departments = ["Information and Communications Technology", "Business Management Education"];
const titles = ["Professor", "Associate Professor", "Assistant Professor", "Lecturer", "Adjunct Professor", "Professor Emeritus", "Research Professor"];
const statuses = ["Active", "On Leave", "Sabbatical", "Retired", "Inactive"];

const DEFAULT_FORM_DATA = {
  firstName: "", lastName: "", email: "", phone: "", office: "",
  department: "", title: "", status: "Active", bio: "",
  specializations: "", education: "", awards: "", officeHours: "", website: ""
};

export default function FacultyManager() {
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<Faculty | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("all");
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch faculty list
  const fetchFaculty = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await apiFetch("/api/admin/faculties");
      if (!response.ok) throw new Error(`Failed to fetch faculty list: ${response.status}`);
      const data: Faculty[] = await response.json();
      setFaculty(data);
    } catch (error) {
      console.error("Fetch Error:", error);
      toast.error("Could not fetch data. Ensure API and token are correct.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchFaculty(); }, [fetchFaculty]);

  const resetForm = () => {
    setFormData(DEFAULT_FORM_DATA);
    setEditingFaculty(null);
    setIsCreateDialogOpen(false);
  };

// Create / Update
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsLoading(true);

  console.log("Submitting with formData:", formData);

  const payload = {
    firstName: formData.firstName,
    lastName: formData.lastName,
    email: formData.email,
    phone: formData.phone,
    department: formData.department,
    title: formData.title,
    status: formData.status,
    office_location: formData.office,
    office_hours: formData.officeHours,
    biography: formData.bio,
    // join arrays into strings so they match backend validation
    specializations: formData.specializations
      .split(",")
      .map((s) => s.trim())
      .join(","),
    education: formData.education
      .split("\n")
      .filter((e) => e.trim())
      .join("\n"),
    awards: formData.awards
      .split("\n")
      .filter((a) => a.trim())
      .join("\n"),
    website: formData.website,

  };

  let apiPath = "/api/admin/faculties";
  let method = "POST";
  
  if (editingFaculty) {
    apiPath = `/api/admin/faculties/${editingFaculty.id}`;
    method = "PUT";
  }
  

// 💡 NEW CODE BLOCK: Defining the request options with the explicit header
  const submitOptions: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json', // Forces the necessary header
      },
      body: JSON.stringify(payload),
    };
    
    try {
      // 💡 NEW API CALL: Pass the complete options object to apiFetch
      const response = await apiFetch(apiPath, submitOptions);

    if (!response.ok) {
      // try to read Laravel validation error messages
      const errorData = await response.json().catch(() => null);
      console.error("API error details:", errorData);
      throw new Error(
        errorData?.message ||
          JSON.stringify(errorData?.errors) ||
          `API error: ${response.statusText}`
      );
    }

    await fetchFaculty();
    toast.success(
      `Faculty profile ${editingFaculty ? "updated" : "created"} successfully!`
    );
  } catch (error: any) {
    console.error("Submission Error:", error);
    toast.error(
      `Failed to ${editingFaculty ? "update" : "create"} profile. ${
        error.message || "Check API and network."
      }`
    );
  } finally {
    setIsLoading(false);
    resetForm();
  }
};

  // Edit
  const handleEdit = (facultyMember: Faculty) => {
    setEditingFaculty(facultyMember);
    setFormData({
      firstName: facultyMember.firstName,
      lastName: facultyMember.lastName,
      email: facultyMember.email,
      phone: facultyMember.phone,
      office: facultyMember.office,
      department: facultyMember.department,
      title: facultyMember.title,
      status: facultyMember.status,
      bio: facultyMember.bio,
      specializations: facultyMember.specializations.join(", "),
      education: facultyMember.education.join("\n"),
      awards: facultyMember.awards.join("\n"),
      officeHours: facultyMember.officeHours,
      website: facultyMember.website || "",
    });
    setIsCreateDialogOpen(true);
  };

  // Delete
  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this faculty member?")) return;
    setIsLoading(true);
    try {
      const response = await apiFetch(`/api/admin/faculties/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete resource.");
      await fetchFaculty();
      toast.success("Faculty profile deleted successfully!");
    } catch (error) {
      console.error("Delete Error:", error);
      toast.error("Failed to delete profile. Check API and network.");
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-800";
      case "On Leave": return "bg-orange-100 text-orange-800";
      case "Sabbatical": return "bg-blue-100 text-blue-800";
      case "Retired": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getInitials = (firstName: string, lastName: string) => `${firstName.charAt(0)}${lastName.charAt(0)}`;

  const filteredFaculty = useMemo(() => {
    return faculty.filter(f => {
      const nameMatch = `${f.firstName} ${f.lastName}`.toLowerCase().includes(searchTerm.toLowerCase());
      const deptMatch = f.department.toLowerCase().includes(searchTerm.toLowerCase());
      const emailMatch = f.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSearch = nameMatch || deptMatch || emailMatch;
      const matchesDepartment = !filterDepartment || filterDepartment === "all" || f.department === filterDepartment;
      return matchesSearch && matchesDepartment;
    });
  }, [faculty, searchTerm, filterDepartment]);

  const departmentStats = useMemo(() => {
    return departments.map(dept => ({
      name: dept,
      count: faculty.filter(f => f.department === dept).length
    })).filter(stat => stat.count > 0);
  }, [faculty]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Faculty & Staff Management</h2>
        <div className="flex items-center gap-2">
            <Button variant="outline" onClick={fetchFaculty} disabled={isLoading}>
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                {isLoading ? "Loading..." : "Refresh Data"}
            </Button>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Faculty Member
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingFaculty ? "Edit Faculty Profile" : "Add New Faculty Member"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* --- FORM FIELDS (Same as before) --- */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <Input id="firstName" value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} required />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input id="lastName" value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} required />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input id="phone" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="department">Department</Label>
                      <Select value={formData.department} onValueChange={(value) => setFormData({...formData, department: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          {departments.map(dept => (
                            <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="title">Title</Label>
                      <Select value={formData.title} onValueChange={(value) => setFormData({...formData, title: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select title" />
                        </SelectTrigger>
                        <SelectContent>
                          {titles.map(title => (
                            <SelectItem key={title} value={title}>{title}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="status">Status</Label>
                      <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {statuses.map(status => (
                            <SelectItem key={status} value={status}>{status}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="office">Office Location</Label>
                      <Input id="office" value={formData.office} onChange={(e) => setFormData({...formData, office: e.target.value})} />
                    </div>
                    <div>
                      <Label htmlFor="officeHours">Office Hours</Label>
                      <Input id="officeHours" value={formData.officeHours} onChange={(e) => setFormData({...formData, officeHours: e.target.value})} />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="bio">Biography</Label>
                    <Textarea id="bio" value={formData.bio} onChange={(e) => setFormData({...formData, bio: e.target.value})} rows={3} />
                  </div>
                  
                  <div>
                    <Label htmlFor="specializations">Specializations (comma-separated)</Label>
                    <Input id="specializations" value={formData.specializations} onChange={(e) => setFormData({...formData, specializations: e.target.value})} placeholder="AI, Machine Learning, Data Science" />
                  </div>
                  
                  <div>
                    <Label htmlFor="education">Education (one per line)</Label>
                    <Textarea id="education" value={formData.education} onChange={(e) => setFormData({...formData, education: e.target.value})} rows={3} placeholder="Ph.D. Computer Science - MIT&#10;M.S. Computer Science - Stanford" />
                  </div>
                  
                  <div>
                    <Label htmlFor="awards">Awards & Recognition (one per line)</Label>
                    <Textarea id="awards" value={formData.awards} onChange={(e) => setFormData({...formData, awards: e.target.value})} rows={2} placeholder="Excellence in Teaching Award 2023&#10;Research Innovation Grant 2022" />
                  </div>
                  
                  <div>
                    <Label htmlFor="website">Website (optional)</Label>
                    <Input id="website" type="url" value={formData.website} onChange={(e) => setFormData({...formData, website: e.target.value})} />
                  </div>
                  
                  <div className="flex gap-2 justify-end">
                    <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
                    <Button type="submit" disabled={isLoading}>
                      {isLoading ? (
                        <>
                            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                            Submitting...
                        </>
                      ) : (
                        `${editingFaculty ? "Update" : "Add"} Faculty Member`
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
        </div>
      </div>

      {/* Search and Filters (Same as before) */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search faculty by name, department, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterDepartment} onValueChange={setFilterDepartment}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Filter by department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map(dept => (
              <SelectItem key={dept} value={dept}>{dept}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Faculty List (Same as before) */}
        <div className="lg:col-span-3 space-y-4">
          {filteredFaculty.length === 0 && !isLoading && (
              <Card className="p-8 text-center text-muted-foreground">
                  No faculty members found matching your criteria.
              </Card>
          )}
          {isLoading && (
              <Card className="p-8 text-center text-muted-foreground">
                  <RefreshCw className="w-6 h-6 mr-2 inline-block animate-spin" />
                  Loading faculty data...
              </Card>
          )}
          {filteredFaculty.map((facultyMember) => (
            <Card key={facultyMember.id}>
              {/* ... Card content rendering faculty data ... */}
              <CardHeader>
                <div className="flex items-start gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={facultyMember.profileImage} />
                    <AvatarFallback>
                      {getInitials(facultyMember.firstName, facultyMember.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <CardTitle className="text-xl">
                          {facultyMember.firstName} {facultyMember.lastName}
                        </CardTitle>
                        <p className="text-muted-foreground">{facultyMember.title}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(facultyMember.status)}>
                          {facultyMember.status}
                        </Badge>
                        <Button size="sm" variant="outline" onClick={() => handleEdit(facultyMember)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDelete(facultyMember.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground mb-3">
                      <div className="flex items-center gap-1">
                        <GraduationCap className="w-4 h-4" />
                        <span>{facultyMember.department}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Mail className="w-4 h-4" />
                        <a href={`mailto:${facultyMember.email}`} className="hover:text-primary transition-colors">{facultyMember.email}</a>
                      </div>
                      <div className="flex items-center gap-1">
                        <Phone className="w-4 h-4" />
                        <span>{facultyMember.phone}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>{facultyMember.office}</span>
                      </div>
                    </div>
                    {facultyMember.specializations && facultyMember.specializations.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {facultyMember.specializations.map((spec, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {spec}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">{facultyMember.bio}</p>
                <div className="grid md:grid-cols-2 gap-4">
                  {facultyMember.education && facultyMember.education.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-sm mb-2 flex items-center gap-1">
                        <GraduationCap className="w-4 h-4" />
                        Education
                      </h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {facultyMember.education.map((edu, index) => (
                          <li key={index}>• {edu}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {facultyMember.awards && facultyMember.awards.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-sm mb-2 flex items-center gap-1">
                        <Award className="w-4 h-4" />
                        Awards & Recognition
                      </h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {facultyMember.awards.map((award, index) => (
                          <li key={index}>• {award}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                {facultyMember.officeHours && (
                  <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                    <span className="font-semibold text-sm">Office Hours: </span>
                    <span className="text-sm">{facultyMember.officeHours}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Sidebar (Statistics) (Same as before) */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Department Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {departmentStats.map((stat) => (
                <div key={stat.name} className="flex justify-between items-center">
                  <span className="text-sm">{stat.name}</span>
                  <Badge variant="secondary">{stat.count}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Overall Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm">Total Faculty</span>
                <span className="font-semibold">{faculty.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Active</span>
                <span className="font-semibold">{faculty.filter(f => f.status === "Active").length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">On Leave / Sabbatical</span>
                <span className="font-semibold">{faculty.filter(f => f.status === "On Leave" || f.status === "Sabbatical").length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Professors (All Ranks)</span>
                <span className="font-semibold">{faculty.filter(f => f.title.includes("Professor")).length}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}