"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MathTextarea } from "@/components/tutor/math-fields"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Pencil, Trash2, FileText, Download } from "lucide-react"
import { MarkdownRenderer } from "@/components/notes/markdown-renderer"
import { printNote } from "@/components/notes/print-note"
import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import type { Doc, Id } from "@/convex/_generated/dataModel"
import { LockStatusBadge } from "@/components/access/lock-status-badge"
import { HiddenStatusBadge } from "@/components/access/hidden-status-badge"
import { ItemViews } from "@/components/tutor/item-views"

interface NotesManagerProps {
  courseId: Id<"courses">
}

type NoteWithAccess = Doc<"notes"> & { passwordProtected: boolean }

export function NotesManager({ courseId }: NotesManagerProps) {
  const notes = useQuery(api.notes.listByCourseForTutor, { courseId }) ?? []
  const activity = useQuery(api.views.courseActivity, { courseId })
  const createNote = useMutation(api.notes.create)
  const updateNote = useMutation(api.notes.update)
  const removeNote = useMutation(api.notes.remove)

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingNote, setEditingNote] = useState<NoteWithAccess | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    locked: false,
    hidden: false,
    password: "",
    removePassword: false,
  })
  const [previewMode, setPreviewMode] = useState<"edit" | "preview">("edit")

  const handleCreate = async () => {
    if (formData.password && formData.password.length < 4) {
      alert("Note passwords must be at least 4 characters")
      return
    }
    await createNote({
      courseId,
      title: formData.title,
      content: formData.content,
      locked: formData.locked,
      hidden: formData.hidden,
      password: formData.password || undefined,
    })
    setIsCreateOpen(false)
    resetForm()
  }

  const handleUpdate = async () => {
    if (!editingNote) return
    if (formData.password && formData.password.length < 4) {
      alert("Note passwords must be at least 4 characters")
      return
    }
    await updateNote({
      id: editingNote._id,
      title: formData.title,
      content: formData.content,
      locked: formData.locked,
      hidden: formData.hidden,
      password: formData.password || undefined,
      removePassword: formData.removePassword,
    })
    setEditingNote(null)
    resetForm()
  }

  const handleDelete = async (id: Id<"notes">) => {
    if (confirm("Are you sure you want to delete this note?")) {
      await removeNote({ id })
    }
  }

  const resetForm = () => {
    setFormData({ title: "", content: "", locked: false, hidden: false, password: "", removePassword: false })
    setPreviewMode("edit")
  }

  const openEdit = (note: NoteWithAccess) => {
    setEditingNote(note)
    setFormData({
      title: note.title,
      content: note.content,
      locked: note.locked ?? false,
      hidden: note.hidden ?? false,
      password: "",
      removePassword: false,
    })
  }

  const downloadAsPdf = (note: Doc<"notes">) => printNote(note.title, note.content)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Notes</h2>
          <p className="text-muted-foreground">Create and manage course notes with markdown</p>
        </div>
        <Dialog
          open={isCreateOpen || !!editingNote}
          onOpenChange={(open) => {
            setIsCreateOpen(open)
            if (!open) {
              setEditingNote(null)
              resetForm()
            }
          }}
        >
          <DialogTrigger asChild>
            <Button className="bg-blue-600 text-white hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Note
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingNote ? "Edit Note" : "Create New Note"}</DialogTitle>
              <DialogDescription>Write your notes using markdown formatting</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="note-title">Note Title</Label>
                <Input
                  id="note-title"
                  placeholder="e.g., Variables and Data Types"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="note-password">
                  {editingNote?.passwordProtected ? "Replace Access Password" : "Access Password (Optional)"}
                </Label>
                <Input
                  id="note-password"
                  type="password"
                  minLength={4}
                  maxLength={128}
                  placeholder={editingNote?.passwordProtected ? "Leave blank to keep current password" : "At least 4 characters"}
                  value={formData.password}
                  disabled={formData.removePassword}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Students must enter this in addition to any course password.
                </p>
                {editingNote?.passwordProtected && (
                  <label className="mt-2 flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={formData.removePassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          removePassword: e.target.checked,
                          password: e.target.checked ? "" : formData.password,
                        })
                      }
                    />
                    Remove note password
                  </label>
                )}
              </div>

              <label className="flex items-start gap-3 rounded-lg border p-4">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={formData.locked}
                  onChange={(e) => setFormData({ ...formData, locked: e.target.checked })}
                />
                <span>
                  <span className="block font-medium">Lock note</span>
                  <span className="block text-sm text-muted-foreground">
                    Students can see this note but cannot open it.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3 rounded-lg border p-4">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={formData.hidden}
                  onChange={(e) => setFormData({ ...formData, hidden: e.target.checked })}
                />
                <span>
                  <span className="block font-medium">Hide note</span>
                  <span className="block text-sm text-muted-foreground">
                    Removes it from every student view and blocks direct links.
                  </span>
                </span>
              </label>

              <Tabs value={previewMode} onValueChange={(v: any) => setPreviewMode(v)} className="w-full">
                <TabsList className="grid w-full grid-cols-2 max-w-xs">
                  <TabsTrigger value="edit">Edit</TabsTrigger>
                  <TabsTrigger value="preview">Preview</TabsTrigger>
                </TabsList>

                <TabsContent value="edit" className="mt-4">
                  <div>
                    <Label htmlFor="note-content">Content (Markdown)</Label>
                    <MathTextarea
                      showPreview={false}
                      id="note-content"
                      placeholder="# Heading"
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      className="min-h-[400px] font-mono"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      Supports markdown formatting: headings, lists, code blocks, bold, italic, and more. Use Equation for maths ($…$ in a sentence, or a $$ … $$ block on its own line), and put a worked answer in a ~~~answer block to show it under "Show answer".
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="preview" className="mt-4">
                  <div className="border rounded-lg p-6 min-h-[400px] bg-muted/30">
                    {formData.content ? (
                      <MarkdownRenderer content={formData.content} />
                    ) : (
                      <p className="text-muted-foreground text-center py-12">No content to preview</p>
                    )}
                  </div>
                </TabsContent>
              </Tabs>

              <Button onClick={editingNote ? handleUpdate : handleCreate} className="w-full">
                {editingNote ? "Save Changes" : "Create Note"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {notes.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No notes yet</h3>
              <p className="text-muted-foreground">Create your first note to get started</p>
            </CardContent>
          </Card>
        ) : (
          notes.map((note) => (
            <Card key={note._id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle>{note.title}</CardTitle>
                      <LockStatusBadge locked={note.locked ?? false} />
                      <LockStatusBadge locked={note.passwordProtected} label="Password" />
                      <HiddenStatusBadge hidden={note.hidden ?? false} />
                    </div>
                    <CardDescription className="mt-1">
                      Last updated {new Date(note.updatedAt).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={() => downloadAsPdf(note)} title="Download as PDF">
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => openEdit(note)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => handleDelete(note._id)}>
                      <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground line-clamp-2">{note.content.substring(0, 150)}...</div>
                <div className="mt-4 border-t pt-3">
                  <ItemViews activity={activity} itemType="note" itemId={note._id} />
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
