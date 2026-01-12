import { useState } from "react";
import { useNotices, useCreateNotice } from "@/hooks/use-coop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Bell, Calendar, Loader2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { insertNoticeSchema, type InsertNotice } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";

export default function Notices() {
  const { data: notices, isLoading } = useNotices();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-foreground">নোটিশ বোর্ড</h2>
          <p className="text-muted-foreground">সমিতির গুরুত্বপূর্ণ নোটিশসমূহ</p>
        </div>
        <CreateNoticeDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notices?.length === 0 ? (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              কোন নোটিশ নেই
            </div>
          ) : (
            notices?.map((notice) => (
              <Card key={notice.id} className="shadow-sm hover:shadow-md transition-all duration-300 border-l-4 border-l-primary">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg font-semibold line-clamp-2">{notice.title}</CardTitle>
                    {notice.priority === 'high' && (
                       <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-medium">জরুরী</span>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm line-clamp-4 whitespace-pre-wrap">{notice.content}</p>
                </CardContent>
                <CardFooter className="text-xs text-muted-foreground border-t pt-4 flex items-center gap-2">
                  <Calendar className="h-3 w-3" />
                  {new Date(notice.date || "").toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' })}
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function CreateNoticeDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const { toast } = useToast();
  const { mutate, isPending } = useCreateNotice();
  
  const form = useForm<InsertNotice>({
    resolver: zodResolver(insertNoticeSchema),
    defaultValues: {
      title: "",
      content: "",
      priority: "normal"
    }
  });

  function onSubmit(data: InsertNotice) {
    mutate(data, {
      onSuccess: () => {
        toast({ title: "সফল!", description: "নোটিশ প্রকাশিত হয়েছে।" });
        onOpenChange(false);
        form.reset();
      },
      onError: (error) => {
        toast({ variant: "destructive", title: "ত্রুটি", description: error.message });
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20">
          <Plus className="mr-2 h-4 w-4" /> নতুন নোটিশ
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>নতুন নোটিশ প্রকাশ করুন</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>শিরোনাম *</Label>
            <Input {...form.register("title")} placeholder="নোটিশের শিরোনাম..." />
            {form.formState.errors.title && <p className="text-red-500 text-xs">{form.formState.errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>গুরুত্ব</Label>
            <Select onValueChange={(val) => form.setValue("priority", val)} defaultValue="normal">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="normal">সাধারণ</SelectItem>
                <SelectItem value="high">জরুরী</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>বিস্তারিত *</Label>
            <Textarea {...form.register("content")} placeholder="নোটিশের বিস্তারিত লিখুন..." className="min-h-[150px]" />
            {form.formState.errors.content && <p className="text-red-500 text-xs">{form.formState.errors.content.message}</p>}
          </div>
          
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>বাতিল</Button>
            <Button type="submit" disabled={isPending} className="bg-primary hover:bg-primary/90">
              {isPending ? "প্রকাশ করা হচ্ছে..." : "প্রকাশ করুন"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
