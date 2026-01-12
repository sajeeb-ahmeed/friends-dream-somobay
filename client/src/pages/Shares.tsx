import { useState } from "react";
import { useShares, useCreateShare, useMembers } from "@/hooks/use-coop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PieChart, Loader2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { insertShareSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { z } from "zod";

const formSchema = insertShareSchema.extend({
  memberId: z.coerce.number().min(1, "সদস্য নির্বাচন করুন"),
  amount: z.coerce.number().min(1, "শেয়ার মূল্য আবশ্যক"),
  quantity: z.coerce.number().min(1, "শেয়ার সংখ্যা আবশ্যক"),
});

export default function Shares() {
  const { data: shares, isLoading } = useShares();
  const { data: members } = useMembers();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const getMemberName = (id: number) => members?.find(m => m.id === id)?.name || "অজানা";
  
  const totalShareCapital = shares?.reduce((acc, curr) => acc + (curr.amount * curr.quantity), 0) || 0;

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-foreground">শেয়ার ব্যবস্থাপনা</h2>
          <p className="text-muted-foreground">সদস্যদের শেয়ার ক্রয়ের বিবরণ</p>
        </div>
        <Button 
          onClick={() => setIsDialogOpen(true)}
          className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20"
        >
          <PieChart className="mr-2 h-4 w-4" /> শেয়ার ক্রয়
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary text-primary-foreground shadow-lg shadow-primary/20">
          <CardHeader>
            <CardTitle className="text-lg font-medium opacity-90">মোট শেয়ার মূলধন</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">৳ {totalShareCapital.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <CreateShareDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} members={members || []} />

      <Card className="shadow-sm border-border/50 overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>তারিখ</TableHead>
              <TableHead>সদস্যের নাম</TableHead>
              <TableHead>ধরণ</TableHead>
              <TableHead>সংখ্যা</TableHead>
              <TableHead>প্রতিটির মূল্য</TableHead>
              <TableHead className="text-right">মোট মূল্য</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                </TableCell>
              </TableRow>
            ) : shares?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  কোন শেয়ার তথ্য পাওয়া যায়নি
                </TableCell>
              </TableRow>
            ) : (
              shares?.map((share) => (
                <TableRow key={share.id} className="hover:bg-muted/30">
                  <TableCell>{new Date(share.date || "").toLocaleDateString()}</TableCell>
                  <TableCell className="font-medium">{getMemberName(share.memberId)}</TableCell>
                  <TableCell>
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">ক্রয়</span>
                  </TableCell>
                  <TableCell>{share.quantity}</TableCell>
                  <TableCell>৳{share.amount}</TableCell>
                  <TableCell className="text-right font-mono font-medium">৳{(share.amount * share.quantity).toLocaleString()}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

function CreateShareDialog({ open, onOpenChange, members }: { open: boolean, onOpenChange: (open: boolean) => void, members: any[] }) {
  const { toast } = useToast();
  const { mutate, isPending } = useCreateShare();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      memberId: 0,
      amount: 100, // Default share price
      quantity: 1,
      type: "buy"
    }
  });

  function onSubmit(data: z.infer<typeof formSchema>) {
    mutate(data, {
      onSuccess: () => {
        toast({ title: "সফল!", description: "শেয়ার ক্রয় সফল হয়েছে।" });
        onOpenChange(false);
        form.reset();
      },
      onError: (error) => {
        toast({ variant: "destructive", title: "ত্রুটি", description: error.message });
      }
    });
  }

  const sharePrice = form.watch("amount");
  const quantity = form.watch("quantity");
  const total = sharePrice * quantity;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>শেয়ার ক্রয় ফরম</DialogTitle>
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

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>শেয়ার মূল্য (প্রতিটি)</Label>
              <Input type="number" {...form.register("amount")} />
            </div>
            <div className="space-y-2">
              <Label>শেয়ার সংখ্যা</Label>
              <Input type="number" {...form.register("quantity")} />
            </div>
          </div>

          <div className="p-4 bg-muted/50 rounded-lg text-center">
             <p className="text-sm text-muted-foreground">মোট মূল্য</p>
             <p className="text-2xl font-bold text-primary">৳ {total.toLocaleString()}</p>
          </div>
          
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>বাতিল</Button>
            <Button type="submit" disabled={isPending} className="bg-primary hover:bg-primary/90">
              {isPending ? "প্রসেসিং..." : "ক্রয় করুন"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
