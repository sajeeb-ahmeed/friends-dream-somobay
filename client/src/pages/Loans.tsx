import { useState } from "react";
import { useLoans, useCreateLoan, useMembers } from "@/hooks/use-coop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Loader2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { insertLoanSchema, type InsertLoan } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { z } from "zod";

// Extended schema for form handling with coerced numbers
const formSchema = insertLoanSchema.extend({
  amount: z.coerce.number().min(1000, "ঋণের পরিমাণ কমপক্ষে ১০০০ হতে হবে"),
  memberId: z.coerce.number().min(1, "সদস্য নির্বাচন করুন"),
  interestRate: z.coerce.number().min(0),
  durationMonths: z.coerce.number().min(1),
});

export default function Loans() {
  const { data: loans, isLoading } = useLoans();
  const { data: members } = useMembers();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Helper to get member name
  const getMemberName = (id: number) => members?.find(m => m.id === id)?.name || "অজানা";

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-foreground">ঋণ ব্যবস্থাপনা</h2>
          <p className="text-muted-foreground">সক্রিয় ঋণ এবং কিস্তির বিবরণ</p>
        </div>
        <div className="flex items-center gap-3">
           <Button 
            onClick={() => setIsDialogOpen(true)}
            className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20"
          >
            <Plus className="mr-2 h-4 w-4" /> নতুন ঋণ প্রদান
          </Button>
        </div>
      </div>

      <CreateLoanDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} members={members || []} />

      <Card className="shadow-sm border-border/50 overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>সদস্যের নাম</TableHead>
              <TableHead>ঋণের ধরণ</TableHead>
              <TableHead>পরিমাণ</TableHead>
              <TableHead>সুদের হার</TableHead>
              <TableHead>মেয়াদ (মাস)</TableHead>
              <TableHead>তারিখ</TableHead>
              <TableHead>স্ট্যাটাস</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                </TableCell>
              </TableRow>
            ) : loans?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  কোন ঋণ বিতরণ করা হয়নি
                </TableCell>
              </TableRow>
            ) : (
              loans?.map((loan) => (
                <TableRow key={loan.id} className="hover:bg-muted/30">
                  <TableCell className="font-medium">{getMemberName(loan.memberId)}</TableCell>
                  <TableCell>
                    <span className="capitalize px-2 py-1 rounded bg-secondary text-secondary-foreground text-xs">
                      {loan.type === 'general' ? 'সাধারণ' : 'জরুরী'}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono">৳{loan.amount.toLocaleString()}</TableCell>
                  <TableCell>{loan.interestRate}%</TableCell>
                  <TableCell>{loan.durationMonths} মাস</TableCell>
                  <TableCell>{new Date(loan.startDate || "").toLocaleDateString()}</TableCell>
                  <TableCell>
                     <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        loan.status === 'active' ? 'bg-blue-100 text-blue-700' : 
                        loan.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {loan.status === 'active' ? 'চলমান' : loan.status === 'paid' ? 'পরিশোধিত' : 'খেলাপী'}
                      </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

function CreateLoanDialog({ open, onOpenChange, members }: { open: boolean, onOpenChange: (open: boolean) => void, members: any[] }) {
  const { toast } = useToast();
  const { mutate, isPending } = useCreateLoan();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      memberId: 0,
      amount: 0,
      interestRate: 10,
      durationMonths: 12,
      type: "general",
    }
  });

  function onSubmit(data: z.infer<typeof formSchema>) {
    mutate(data, {
      onSuccess: () => {
        toast({ title: "সফল!", description: "ঋণ সফলভাবে বিতরণ করা হয়েছে।" });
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
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>নতুন ঋণ বিতরণ ফরম</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>সদস্য নির্বাচন করুন *</Label>
            <Select onValueChange={(val) => form.setValue("memberId", parseInt(val))}>
              <SelectTrigger>
                <SelectValue placeholder="সদস্য নির্বাচন করুন" />
              </SelectTrigger>
              <SelectContent>
                {members.map(m => (
                  <SelectItem key={m.id} value={m.id.toString()}>{m.name} ({m.phone})</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.memberId && <p className="text-red-500 text-xs">{form.formState.errors.memberId.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>ঋণের ধরণ</Label>
              <Select onValueChange={(val) => form.setValue("type", val)} defaultValue="general">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">সাধারণ ঋণ</SelectItem>
                  <SelectItem value="emergency">জরুরী ঋণ</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>পরিমাণ (টাকা) *</Label>
              <Input type="number" {...form.register("amount")} />
              {form.formState.errors.amount && <p className="text-red-500 text-xs">{form.formState.errors.amount.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>সুদের হার (%)</Label>
              <Input type="number" step="0.1" {...form.register("interestRate")} />
            </div>
            <div className="space-y-2">
              <Label>মেয়াদ (মাস)</Label>
              <Input type="number" {...form.register("durationMonths")} />
            </div>
          </div>
          
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>বাতিল</Button>
            <Button type="submit" disabled={isPending} className="bg-primary hover:bg-primary/90">
              {isPending ? "প্রসেসিং..." : "নিশ্চিত করুন"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
