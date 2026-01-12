import { useState } from "react";
import { useTransactions, useCreateTransaction } from "@/hooks/use-coop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, ArrowUpRight, ArrowDownRight, Loader2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { insertTransactionSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { z } from "zod";

const formSchema = insertTransactionSchema.extend({
  amount: z.coerce.number().min(1, "পরিমাণ আবশ্যক"),
});

export default function Transactions() {
  const { data: transactions, isLoading } = useTransactions();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [trxType, setTrxType] = useState<"income" | "expense">("income");

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-foreground">হিসাব ও লেনদেন</h2>
          <p className="text-muted-foreground">সকল আয়-ব্যয়ের হিসাব</p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={() => { setTrxType("income"); setIsDialogOpen(true); }}
            className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/20"
          >
            <ArrowUpRight className="mr-2 h-4 w-4" /> নতুন আয়
          </Button>
          <Button 
            onClick={() => { setTrxType("expense"); setIsDialogOpen(true); }}
            variant="destructive"
            className="shadow-lg shadow-red-600/20"
          >
            <ArrowDownRight className="mr-2 h-4 w-4" /> নতুন ব্যয়
          </Button>
        </div>
      </div>

      <TransactionDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        type={trxType} 
      />

      <Card className="shadow-sm border-border/50 overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>তারিখ</TableHead>
              <TableHead>বিবরণ</TableHead>
              <TableHead>ক্যাটাগরি</TableHead>
              <TableHead>ধরণ</TableHead>
              <TableHead className="text-right">পরিমাণ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                </TableCell>
              </TableRow>
            ) : transactions?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  কোন লেনদেন পাওয়া যায়নি
                </TableCell>
              </TableRow>
            ) : (
              transactions?.map((trx) => (
                <TableRow key={trx.id} className="hover:bg-muted/30">
                  <TableCell>{new Date(trx.date || "").toLocaleDateString()}</TableCell>
                  <TableCell>{trx.description}</TableCell>
                  <TableCell>
                    <span className="bg-secondary px-2 py-1 rounded text-xs">{trx.category}</span>
                  </TableCell>
                  <TableCell>
                    <span className={`flex items-center gap-1 text-xs font-bold ${trx.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                       {trx.type === 'income' ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                       {trx.type === 'income' ? 'আয়' : 'ব্যয়'}
                    </span>
                  </TableCell>
                  <TableCell className={`text-right font-mono font-medium ${trx.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {trx.type === 'income' ? '+' : '-'}৳{trx.amount.toLocaleString()}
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

function TransactionDialog({ open, onOpenChange, type }: { open: boolean, onOpenChange: (open: boolean) => void, type: "income" | "expense" }) {
  const { toast } = useToast();
  const { mutate, isPending } = useCreateTransaction();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 0,
      description: "",
      category: "",
      method: "cash",
      type: type, // Will be overridden by useEffect if prop changes, but handy default
    }
  });

  // Reset form when type changes or dialog opens
  // (In a real app, useEffect to sync type prop to form value)
  
  function onSubmit(data: z.infer<typeof formSchema>) {
    mutate({ ...data, type }, {
      onSuccess: () => {
        toast({ title: "সফল!", description: "লেনদেন সফলভাবে সংরক্ষিত হয়েছে।" });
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
          <DialogTitle>{type === 'income' ? 'নতুন আয় যুক্ত করুন' : 'নতুন ব্যয় যুক্ত করুন'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>পরিমাণ (টাকা) *</Label>
            <Input type="number" {...form.register("amount")} placeholder="5000" />
            {form.formState.errors.amount && <p className="text-red-500 text-xs">{form.formState.errors.amount.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>ক্যাটাগরি *</Label>
            <Select onValueChange={(val) => form.setValue("category", val)}>
              <SelectTrigger>
                <SelectValue placeholder="ক্যাটাগরি নির্বাচন করুন" />
              </SelectTrigger>
              <SelectContent>
                {type === 'income' ? (
                  <>
                    <SelectItem value="admission_fee">ভর্তি ফি</SelectItem>
                    <SelectItem value="service_charge">সার্ভিস চার্জ</SelectItem>
                    <SelectItem value="form_sales">ফরম বিক্রয়</SelectItem>
                    <SelectItem value="others">অন্যান্য আয়</SelectItem>
                  </>
                ) : (
                  <>
                    <SelectItem value="office_rent">অফিস ভাড়া</SelectItem>
                    <SelectItem value="salary">বেতন ও ভাতা</SelectItem>
                    <SelectItem value="entertainment">আপ্যায়ন</SelectItem>
                    <SelectItem value="utilities">বিদ্যুৎ ও বিল</SelectItem>
                    <SelectItem value="others">অন্যান্য ব্যয়</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
            {form.formState.errors.category && <p className="text-red-500 text-xs">{form.formState.errors.category.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>বিবরণ</Label>
            <Input {...form.register("description")} placeholder="লেনদেনের বিবরণ..." />
          </div>

          <div className="space-y-2">
            <Label>পেমেন্ট মেথড</Label>
            <Select onValueChange={(val) => form.setValue("method", val)} defaultValue="cash">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cash">নগদ (Cash)</SelectItem>
                <SelectItem value="bank">ব্যাংক (Bank)</SelectItem>
                <SelectItem value="mobile_banking">মোবাইল ব্যাংকিং</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>বাতিল</Button>
            <Button 
              type="submit" 
              disabled={isPending} 
              className={type === 'income' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
            >
              {isPending ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
