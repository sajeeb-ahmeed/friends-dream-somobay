import { useState } from "react";
import { useMembers, useCreateMember } from "@/hooks/use-coop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Search, User, Loader2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { insertMemberSchema, type InsertMember } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";

export default function Members() {
  const { data: members, isLoading } = useMembers();
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredMembers = members?.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.phone.includes(searchTerm)
  );

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-foreground">সদস্য ব্যবস্থাপনা</h2>
          <p className="text-muted-foreground">সকল সদস্যের তালিকা এবং তথ্য</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="নাম বা ফোন নম্বর দিয়ে খুঁজুন..." 
              className="pl-9 bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <CreateMemberDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
        </div>
      </div>

      <Card className="shadow-sm border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[100px]">আইডি</TableHead>
                <TableHead>নাম</TableHead>
                <TableHead>পিতার নাম</TableHead>
                <TableHead>মোবাইল</TableHead>
                <TableHead>ঠিকানা</TableHead>
                <TableHead>স্ট্যাটাস</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                  </TableCell>
                </TableRow>
              ) : filteredMembers?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    কোন সদস্য পাওয়া যায়নি
                  </TableCell>
                </TableRow>
              ) : (
                filteredMembers?.map((member) => (
                  <TableRow key={member.id} className="hover:bg-muted/30">
                    <TableCell className="font-mono">{member.memberId || `M-${member.id}`}</TableCell>
                    <TableCell className="font-medium flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <User className="h-4 w-4" />
                      </div>
                      {member.name}
                    </TableCell>
                    <TableCell>{member.fatherName}</TableCell>
                    <TableCell>{member.phone}</TableCell>
                    <TableCell className="max-w-[200px] truncate">{member.address}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${member.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {member.status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

function CreateMemberDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const { toast } = useToast();
  const { mutate, isPending } = useCreateMember();
  
  const form = useForm<InsertMember>({
    resolver: zodResolver(insertMemberSchema),
    defaultValues: {
      name: "",
      fatherName: "",
      motherName: "",
      phone: "",
      nid: "",
      address: "",
      profession: "",
      status: "active",
      memberId: `M-${Math.floor(Math.random() * 10000)}`, // Auto generate mock ID
    }
  });

  function onSubmit(data: InsertMember) {
    mutate(data, {
      onSuccess: () => {
        toast({ title: "সফল!", description: "নতুন সদস্য সফলভাবে যোগ করা হয়েছে।" });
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
          <Plus className="mr-2 h-4 w-4" /> নতুন সদস্য
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>নতুন সদস্য নিবন্ধন ফরম</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>সদস্যের নাম *</Label>
              <Input {...form.register("name")} placeholder="নাম লিখুন" />
              {form.formState.errors.name && <p className="text-red-500 text-xs">{form.formState.errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>মোবাইল নম্বর *</Label>
              <Input {...form.register("phone")} placeholder="017..." />
              {form.formState.errors.phone && <p className="text-red-500 text-xs">{form.formState.errors.phone.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>পিতার নাম</Label>
              <Input {...form.register("fatherName")} placeholder="পিতার নাম" />
            </div>
            <div className="space-y-2">
              <Label>মাতার নাম</Label>
              <Input {...form.register("motherName")} placeholder="মাতার নাম" />
            </div>
            <div className="space-y-2">
              <Label>জাতীয় পরিচয়পত্র (NID)</Label>
              <Input {...form.register("nid")} placeholder="NID নম্বর" />
            </div>
            <div className="space-y-2">
              <Label>পেশা</Label>
              <Input {...form.register("profession")} placeholder="পেশা" />
            </div>
            <div className="col-span-full space-y-2">
              <Label>বর্তমান ঠিকানা</Label>
              <Input {...form.register("address")} placeholder="গ্রাম/মহল্লা, ডাকঘর, থানা, জেলা" />
            </div>
          </div>
          
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>বাতিল</Button>
            <Button type="submit" disabled={isPending} className="bg-primary hover:bg-primary/90">
              {isPending ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
