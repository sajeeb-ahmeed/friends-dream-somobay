import { useState } from "react";
import { useSavings, useCreateSaving, useMembers } from "@/hooks/use-coop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { insertSavingsSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { z } from "zod";

const formSchema = insertSavingsSchema.extend({
  amount: z.coerce.number().min(1, "পরিমাণ আবশ্যক"),
  memberId: z.coerce.number().min(1, "সদস্য নির্বাচন করুন"),
});

export default function Savings() {
  const { data: savings, isLoading } = useSavings();
  const { data: members } = useMembers();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const getMemberName = (id: number) => members?.find(m => m.id === id)?.name || "অজানা";

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-foreground">সঞ্চয় ও আমানত</h2>
          <p className="text-muted-foreground">সদস্যদের সঞ্চয় জমার তালিকা</p>
        </div>
        <Button 
          onClick={() => setIsDialogOpen(true)}
          className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20"
        >
          <Plus className="mr-2 h-4 w-4" /> সঞ্চয় জমা করুন
        </Button>
      </div>

      <CreateSavingDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} members={members || []} />

      <Card className="shadow-sm border-border/50 overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>তারিখ</TableHead>
              <TableHead>সদস্যের নাম</TableHead>
              <TableHead>ধরণ</TableHead>
              <TableHead>পরিমাণ</TableHead>
              <TableHead>স্ট্যাটাস</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                </TableCell>
              </TableRow>
            ) : savings?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  কোন সঞ্চয় জমা পাওয়া যায়নি
                </TableCell>
              </TableRow>
            ) : (
              savings?.map((saving) => (
                <TableRow key={saving.id} className="hover:bg-muted/30">
                  <TableCell>{new Date(saving.date || "").toLocaleDateString()}</TableCell>
                  <TableCell className="font-medium">{getMemberName(saving.memberId)}</TableCell>
                  <TableCell>
                    <span className="capitalize bg-secondary px-2 py-1 rounded text-xs">{saving.type}</span>
                  </TableCell>
                  <TableCell className="font-mono">৳{saving.amount.toLocaleString()}</TableCell>
                  <TableCell>
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium">জমা</span>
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

function CreateSavingDialog({ open, onOpenChange, members }: { open: boolean, onOpenChange: (open: boolean) => void, members: any[] }) {
  const { toast } = useToast();
  const { mutate, isPending } = useCreateSaving();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      memberId: 0,
      amount: 0,
      type: "monthly",
      status: "deposit"
    }
  });

  function onSubmit(data: z.infer<typeof formSchema>) {
    mutate(data, {
      onSuccess: () => {
        toast({ title: "সফল!", description: "সঞ্চয় সফলভাবে জমা হয়েছে।" });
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
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>সঞ্চয় জমা ফরম</DialogTitle>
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
                  <SelectItem key={m.id} value={m.id.toString()}>{m.name} ({m.memberId})</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.memberId && <p className="text-red-500 text-xs">{form.formState.errors.memberId.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>সঞ্চয়ের ধরণ</Label>
            <Select onValueChange={(val) => form.setValue("type", val)} defaultValue="monthly">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">দৈনিক সঞ্চয়</SelectItem>
                <SelectItem value="weekly">সাপ্তাহিক সঞ্চয়</SelectItem>
                <SelectItem value="monthly">মাসিক সঞ্চয়</SelectItem>
                <SelectItem value="fdr">FDR / ফিক্সড ডিপোজিট</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>পরিমাণ (টাকা) *</Label>
            <Input type="number" {...form.register("amount")} placeholder="500" />
            {form.formState.errors.amount && <p className="text-red-500 text-xs">{form.formState.errors.amount.message}</p>}
          </div>
          
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>বাতিল</Button>
            <Button type="submit" disabled={isPending} className="bg-primary hover:bg-primary/90">
              {isPending ? "জমা হচ্ছে..." : "জমা করুন"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
