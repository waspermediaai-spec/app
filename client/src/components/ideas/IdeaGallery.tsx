import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Heart, Eye, MessageSquare, Plus, Search, Filter, Camera, Image as ImageIcon, Zap, Monitor, FileText, Package, Lightbulb, Trash2, Share2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { CreativeIdea } from '@shared/schema';
import { StorageUsageBar } from '../storage/StorageUsageBar';

interface IdeaGalleryProps {
  staffId: string;
  staffName: string;
  department: string;
}

interface UploadFormData {
  title: string;
  description: string;
  category: string;
  tags: string[];
  notes: string;
  isPrivate: boolean;
}

const categories = ['branding', 'social_media', 'web_design', 'print', 'packaging'];

export function IdeaGallery({ staffId, staffName, department }: IdeaGalleryProps) {
  const [selectedIdea, setSelectedIdea] = useState<CreativeIdea | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [ideaToShare, setIdeaToShare] = useState<CreativeIdea | null>(null);
  const [shareMessage, setShareMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'my-ideas' | 'shared-with-me'>('my-ideas');
  const [uploadFormData, setUploadFormData] = useState<UploadFormData>({
    title: '',
    description: '',
    category: 'branding',
    tags: [],
    notes: '',
    isPrivate: false,
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch creative ideas (my ideas)
  const { data: ideas = [], isLoading } = useQuery({
    queryKey: ['/api/creative-ideas', department, staffId],
    queryFn: () => fetch(`/api/creative-ideas/${department}?staffId=${staffId}`).then(res => res.json()),
  });

  // Fetch shared ideas (ideas shared with this department)
  const { data: sharedIdeas = [], isLoading: isLoadingShared } = useQuery({
    queryKey: ['/api/idea-shares/accepted', department],
    queryFn: () => fetch(`/api/idea-shares/accepted/${department}`).then(res => res.json()),
    enabled: activeTab === 'shared-with-me',
  });

  // Upload idea mutation
  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch('/api/creative-ideas/upload', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/creative-ideas', department] });
      setIsUploadOpen(false);
      resetUploadForm();
      toast({ title: 'Success', description: 'Creative idea uploaded successfully!' });
    },
    onError: (error: any) => {
      console.error('Upload error:', error);
      
      if (error.message?.includes('413') || error.message?.includes('storage limit')) {
        toast({ 
          title: 'Storage Limit Exceeded', 
          description: 'Your department storage is full. Check the Files tab to manage storage or request more space.',
          variant: 'destructive' 
        });
      } else if (error.message?.includes('Storage service unavailable')) {
        toast({ 
          title: 'Storage Service Required', 
          description: 'Secure Google Cloud Storage is required for file uploads. Please contact your system administrator.',
          variant: 'destructive' 
        });
      } else {
        toast({ 
          title: 'Upload Failed', 
          description: 'Unable to upload file to secure storage. Please try again or check the Files tab.',
          variant: 'destructive' 
        });
      }
    },
  });

  // Update notes mutation
  const updateNotesMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: number; notes: string }) => {
      const response = await fetch(`/api/creative-ideas/${id}/notes`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      });
      if (!response.ok) throw new Error('Update failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/creative-ideas', department] });
      toast({ title: 'Success', description: 'Notes updated successfully!' });
    },
  });

  const resetUploadForm = () => {
    setUploadFormData({
      title: '',
      description: '',
      category: 'branding',
      tags: [],
      notes: '',
      isPrivate: false,
    });
    setSelectedFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleUpload = () => {
    if (!selectedFile || !uploadFormData.title) {
      toast({ title: 'Error', description: 'Please select a file and enter a title', variant: 'destructive' });
      return;
    }

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('staffId', staffId);
    formData.append('staffName', staffName);
    formData.append('department', department);
    formData.append('title', uploadFormData.title);
    formData.append('description', uploadFormData.description);
    formData.append('category', uploadFormData.category);
    formData.append('tags', JSON.stringify(uploadFormData.tags));
    formData.append('notes', uploadFormData.notes);
    formData.append('isPrivate', uploadFormData.isPrivate.toString());

    uploadMutation.mutate(formData);
  };

  const handleUpdateNotes = (idea: CreativeIdea, newNotes: string) => {
    updateNotesMutation.mutate({ id: idea.id, notes: newNotes });
    setSelectedIdea({ ...idea, notes: newNotes });
  };

  // Delete idea mutation
  const deleteMutation = useMutation({
    mutationFn: async (ideaId: number) => {
      const response = await fetch(`/api/creative-ideas/${ideaId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staffId }),
      });
      if (!response.ok) throw new Error('Delete failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/creative-ideas', department] });
      toast({ title: 'Success', description: 'Creative idea deleted successfully!' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to delete creative idea', variant: 'destructive' });
    },
  });

  const handleDeleteIdea = (idea: CreativeIdea) => {
    if (window.confirm(`Are you sure you want to delete "${idea.title}"? This action cannot be undone.`)) {
      deleteMutation.mutate(idea.id);
    }
  };

  const handleShareIdea = (idea: CreativeIdea) => {
    setIdeaToShare(idea);
    setShareMessage('');
    setIsShareModalOpen(true);
  };

  // Share idea mutation
  const shareMutation = useMutation({
    mutationFn: async (shareData: { ideaId: number; sharedWithDepartment: string; shareMessage: string }) => {
      const response = await fetch('/api/idea-shares', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ideaId: shareData.ideaId,
          sharedByStaffId: staffId,
          sharedByStaffName: staffName,
          sharedWithDepartment: shareData.sharedWithDepartment,
          shareMessage: shareData.shareMessage,
        }),
      });
      if (!response.ok) throw new Error('Share failed');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: 'Success!', description: 'Idea shared with Account Management team!' });
      setIsShareModalOpen(false);
      setIdeaToShare(null);
      setShareMessage('');
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to share idea', variant: 'destructive' });
    },
  });

  const handleSubmitShare = () => {
    if (!ideaToShare) return;
    
    shareMutation.mutate({
      ideaId: ideaToShare.id,
      sharedWithDepartment: 'Account Management',
      shareMessage: shareMessage,
    });
  };

  // Filter ideas based on search and category
  const filteredIdeas = (ideas || []).filter((idea: CreativeIdea) => {
    const matchesSearch = !searchQuery || 
      idea.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      idea.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      idea.notes?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = !selectedCategory || selectedCategory === 'all' || idea.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="aspect-square bg-gray-200 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Unified Storage Security Notice */}
      <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg flex items-center justify-center">
          <Upload className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-blue-900">
            Secure Google Cloud Storage Integration
          </p>
          <p className="text-xs text-blue-700">
            All creative ideas are stored securely using your department's allocated storage. View detailed usage in the Files tab.
          </p>
        </div>
      </div>

      {/* Storage Usage Bar */}
      <StorageUsageBar 
        department={department}
        staffId={staffId}
        staffName={staffName}
      />
      
      {/* Header with Upload Button and Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <h3 className="text-xl font-semibold text-gray-900">Creative Ideas Gallery</h3>
        
        <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#F5C72E] hover:bg-[#E5B71E] text-black">
              <Plus className="w-4 h-4 mr-2" />
              Add Idea
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Upload New Creative Idea</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              {/* File Upload Area */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                {previewUrl ? (
                  <div className="space-y-4">
                    <img src={previewUrl} alt="Preview" className="max-w-full h-48 object-cover mx-auto rounded" />
                    <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                      <Camera className="w-4 h-4 mr-2" />
                      Change Image
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <ImageIcon className="w-12 h-12 text-gray-400 mx-auto" />
                    <div>
                      <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                        <Upload className="w-4 h-4 mr-2" />
                        Choose Image
                      </Button>
                      <p className="text-sm text-gray-500 mt-2">Upload PNG, JPG, or GIF up to 10MB</p>
                    </div>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={uploadFormData.title}
                    onChange={(e) => setUploadFormData({ ...uploadFormData, title: e.target.value })}
                    placeholder="Enter idea title"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select 
                    value={uploadFormData.category} 
                    onValueChange={(value) => setUploadFormData({ ...uploadFormData, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat}>
                          {cat.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={uploadFormData.description}
                  onChange={(e) => setUploadFormData({ ...uploadFormData, description: e.target.value })}
                  placeholder="Describe your creative idea..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={uploadFormData.notes}
                  onChange={(e) => setUploadFormData({ ...uploadFormData, notes: e.target.value })}
                  placeholder="Add any additional notes..."
                  rows={2}
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPrivate"
                  checked={uploadFormData.isPrivate}
                  onChange={(e) => setUploadFormData({ ...uploadFormData, isPrivate: e.target.checked })}
                />
                <Label htmlFor="isPrivate">Make this idea private (only visible to you)</Label>
              </div>

              <div className="flex gap-3 pt-4">
                <Button 
                  onClick={handleUpload}
                  disabled={uploadMutation.isPending || !selectedFile || !uploadFormData.title}
                  className="bg-[#F5C72E] hover:bg-[#E5B71E] text-black"
                >
                  {uploadMutation.isPending ? 'Uploading...' : 'Upload Idea'}
                </Button>
                <Button variant="outline" onClick={() => setIsUploadOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs for My Ideas vs Shared with Me */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'my-ideas' | 'shared-with-me')}>
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="my-ideas">My Ideas</TabsTrigger>
          <TabsTrigger value="shared-with-me">Shared with Me</TabsTrigger>
        </TabsList>

        <TabsContent value="my-ideas" className="space-y-6">
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search ideas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>
                    {cat.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* My Ideas Gallery Grid */}
      {filteredIdeas.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
          {filteredIdeas.map((idea: CreativeIdea) => (
            <Card 
              key={idea.id} 
              className="group cursor-pointer border-0 shadow-sm hover:shadow-md transition-all duration-200"
              onClick={() => setSelectedIdea(idea)}
            >
              <CardContent className="p-0">
                <div className="relative aspect-square">
                  {idea.imageUrl && (idea.imageUrl.startsWith('data:') || idea.imageUrl.startsWith('https://storage.googleapis.com/')) ? (
                    <img
                      src={idea.imageUrl}
                      alt={idea.title}
                      className="w-full h-full object-cover rounded-lg"
                      loading="lazy"
                    />
                  ) : null}
                  
                  {/* Beautiful placeholder when no image or invalid URL */}
                  <div className={`w-full h-full rounded-lg flex flex-col items-center justify-center bg-gradient-to-br from-[#F5C72E] to-[#E5B71E] ${idea.imageUrl && (idea.imageUrl.startsWith('data:') || idea.imageUrl.startsWith('https://storage.googleapis.com/')) ? 'hidden' : ''}`}>
                    <div className="text-center p-4">
                      {idea.category === 'branding' && <Zap className="w-8 h-8 text-[#333132] mx-auto mb-2" />}
                      {idea.category === 'social_media' && <MessageSquare className="w-8 h-8 text-[#333132] mx-auto mb-2" />}
                      {idea.category === 'web_design' && <Monitor className="w-8 h-8 text-[#333132] mx-auto mb-2" />}
                      {idea.category === 'print' && <FileText className="w-8 h-8 text-[#333132] mx-auto mb-2" />}
                      {idea.category === 'packaging' && <Package className="w-8 h-8 text-[#333132] mx-auto mb-2" />}
                      {!['branding', 'social_media', 'web_design', 'print', 'packaging'].includes(idea.category) && <Lightbulb className="w-8 h-8 text-[#333132] mx-auto mb-2" />}
                      
                      <h4 className="text-sm font-semibold text-[#333132] text-center leading-tight">{idea.title}</h4>
                      <p className="text-xs text-[#333132] opacity-80 mt-1 capitalize">{idea.category.replace('_', ' ')}</p>
                    </div>
                  </div>
                  
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 rounded-lg flex items-end">
                    <div className="w-full p-2 translate-y-full group-hover:translate-y-0 transition-transform duration-200">
                      <p className="text-white text-xs font-medium truncate">{idea.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary" className="text-xs">
                          {idea.category.replace('_', ' ')}
                        </Badge>
                        {idea.isPrivate && (
                          <Badge variant="outline" className="text-xs border-white text-white">
                            Private
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Action buttons - Delete and Share */}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleShareIdea(idea);
                      }}
                      className="bg-white bg-opacity-90 hover:bg-opacity-100 text-gray-700 p-1.5 rounded-full shadow-sm hover:shadow-md transition-all duration-200"
                      title="Share with team"
                    >
                      <Share2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteIdea(idea);
                      }}
                      className="bg-red-500 bg-opacity-90 hover:bg-opacity-100 text-white p-1.5 rounded-full shadow-sm hover:shadow-md transition-all duration-200"
                      title="Delete idea"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  
                  {/* Engagement indicators */}
                  <div className="absolute top-2 left-2 flex gap-1">
                    {idea.likeCount > 0 && (
                      <div className="bg-black bg-opacity-60 text-white text-xs px-1.5 py-0.5 rounded flex items-center gap-1">
                        <Heart className="w-3 h-3" />
                        {idea.likeCount}
                      </div>
                    )}
                    {idea.viewCount > 0 && (
                      <div className="bg-black bg-opacity-60 text-white text-xs px-1.5 py-0.5 rounded flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {idea.viewCount}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No ideas found</h3>
          <p className="text-gray-500 mb-4">
            {searchQuery || selectedCategory 
              ? 'Try adjusting your search or filter criteria'
              : 'Start building your creative repository by uploading your first idea'
            }
          </p>
          <Button 
            onClick={() => setIsUploadOpen(true)}
            className="bg-[#F5C72E] hover:bg-[#E5B71E] text-black"
          >
            <Plus className="w-4 h-4 mr-2" />
            Upload First Idea
          </Button>
        </div>
      )}
        </TabsContent>

        <TabsContent value="shared-with-me" className="space-y-6">
          <div className="text-center py-12">
            <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No shared ideas yet</h3>
            <p className="text-gray-500">Ideas shared with Creative Design will appear here</p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Idea Detail Modal */}
      <Dialog open={!!selectedIdea} onOpenChange={() => setSelectedIdea(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedIdea && (
            <div>
              <DialogHeader>
                <DialogTitle className="flex items-center justify-between">
                  <span>{selectedIdea.title}</span>
                  <div className="flex items-center gap-2">
                    <Badge>{selectedIdea.category.replace('_', ' ')}</Badge>
                    {selectedIdea.isPrivate && <Badge variant="outline">Private</Badge>}
                  </div>
                </DialogTitle>
              </DialogHeader>

              <Tabs defaultValue="preview" className="mt-4">
                <TabsList>
                  <TabsTrigger value="preview">Preview</TabsTrigger>
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="notes">Notes</TabsTrigger>
                </TabsList>

                <TabsContent value="preview" className="mt-4">
                  <div className="space-y-4">
                    {selectedIdea.imageUrl && selectedIdea.imageUrl.startsWith('data:') ? (
                      <img
                        src={selectedIdea.imageUrl}
                        alt={selectedIdea.title}
                        className="w-full max-h-96 object-contain rounded-lg bg-gray-50"
                      />
                    ) : (
                      <div className="w-full h-96 rounded-lg flex flex-col items-center justify-center bg-gradient-to-br from-[#F5C72E] to-[#E5B71E]">
                        <div className="text-center p-8">
                          {selectedIdea.category === 'branding' && <Zap className="w-16 h-16 text-[#333132] mx-auto mb-4" />}
                          {selectedIdea.category === 'social_media' && <MessageSquare className="w-16 h-16 text-[#333132] mx-auto mb-4" />}
                          {selectedIdea.category === 'web_design' && <Monitor className="w-16 h-16 text-[#333132] mx-auto mb-4" />}
                          {selectedIdea.category === 'print' && <FileText className="w-16 h-16 text-[#333132] mx-auto mb-4" />}
                          {selectedIdea.category === 'packaging' && <Package className="w-16 h-16 text-[#333132] mx-auto mb-4" />}
                          {!['branding', 'social_media', 'web_design', 'print', 'packaging'].includes(selectedIdea.category) && <Lightbulb className="w-16 h-16 text-[#333132] mx-auto mb-4" />}
                          
                          <h4 className="text-2xl font-bold text-[#333132] mb-2">{selectedIdea.title}</h4>
                          <p className="text-lg text-[#333132] opacity-80 capitalize">{selectedIdea.category.replace('_', ' ')}</p>
                        </div>
                      </div>
                    )}
                    {selectedIdea.description && (
                      <p className="text-gray-700">{selectedIdea.description}</p>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="details" className="mt-4">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Created by</Label>
                        <p className="text-gray-900">{selectedIdea.staffName}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Department</Label>
                        <p className="text-gray-900">{selectedIdea.department}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">File size</Label>
                        <p className="text-gray-900">
                          {selectedIdea.fileSize ? `${(selectedIdea.fileSize / 1024 / 1024).toFixed(2)} MB` : 'Unknown'}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Created on</Label>
                        <p className="text-gray-900">
                          {new Date(selectedIdea.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 pt-2">
                      <div className="flex items-center gap-1">
                        <Heart className="w-4 h-4 text-red-500" />
                        <span className="text-sm">{selectedIdea.likeCount} likes</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4 text-blue-500" />
                        <span className="text-sm">{selectedIdea.viewCount} views</span>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="notes" className="mt-4">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="ideaNotes">Notes</Label>
                      <Textarea
                        id="ideaNotes"
                        value={selectedIdea.notes || ''}
                        onChange={(e) => setSelectedIdea({ ...selectedIdea, notes: e.target.value })}
                        placeholder="Add notes about this idea..."
                        rows={6}
                        className="mt-1"
                      />
                    </div>
                    <Button
                      onClick={() => handleUpdateNotes(selectedIdea, selectedIdea.notes || '')}
                      disabled={updateNotesMutation.isPending}
                      className="bg-[#F5C72E] hover:bg-[#E5B71E] text-black"
                    >
                      {updateNotesMutation.isPending ? 'Saving...' : 'Save Notes'}
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Share Idea Modal */}
      <Dialog open={isShareModalOpen} onOpenChange={setIsShareModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Share Idea with Account Management</DialogTitle>
          </DialogHeader>
          
          {ideaToShare && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900">{ideaToShare.title}</h4>
                <p className="text-sm text-gray-600 capitalize">{ideaToShare.category.replace('_', ' ')}</p>
              </div>
              
              <div>
                <Label htmlFor="shareMessage">Message (optional)</Label>
                <Textarea
                  id="shareMessage"
                  value={shareMessage}
                  onChange={(e) => setShareMessage(e.target.value)}
                  placeholder="Add a message for the Account Management team..."
                  rows={3}
                  className="mt-1"
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button 
                  onClick={handleSubmitShare}
                  disabled={shareMutation.isPending}
                  className="bg-[#F5C72E] hover:bg-[#E5B71E] text-black"
                >
                  {shareMutation.isPending ? 'Sharing...' : 'Share Idea'}
                </Button>
                <Button variant="outline" onClick={() => setIsShareModalOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}