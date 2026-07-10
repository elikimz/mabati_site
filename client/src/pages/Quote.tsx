import { useState } from "react";
import { useSearch } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { motion } from "framer-motion";
import { CheckCircle2, FileText, Phone, Mail, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/lib/trpc";

const schema = z.object({
  customerName: z.string().min(1, "Name is required"),
  customerEmail: z.string().email("Invalid email").optional().or(z.literal("")),
  customerPhone: z.string().min(7, "Phone number is required"),
  location: z.string().optional(),
  productName: z.string().optional(),
  quantity: z.string().optional(),
  projectDetails: z.string().optional(),
  preferredContact: z.enum(["phone", "email", "whatsapp"]).optional(),
});

type FormData = z.infer<typeof schema>;

export default function Quote() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const prefilledProduct = params.get("product") ?? "";
  const prefilledProductId = params.get("productId") ? parseInt(params.get("productId")!) : undefined;

  const [submitted, setSubmitted] = useState(false);
  const [refNumber, setRefNumber] = useState("");

  const { data: products } = trpc.products.list.useQuery({ limit: 50 });
  const submitMutation = trpc.quotes.submit.useMutation({
    onSuccess: (data) => {
      setRefNumber(data.refNumber);
      setSubmitted(true);
    },
    onError: (err) => {
      toast.error("Failed to submit quote request. Please try again.");
    },
  });

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { productName: prefilledProduct },
  });

  const onSubmit = (data: FormData) => {
    submitMutation.mutate({ ...data, productId: prefilledProductId });
  };

  if (submitted) {
    return (
      <PublicLayout>
        <section className="section-py bg-background min-h-[60vh] flex items-center">
          <div className="container max-w-lg text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
              </div>
              <h2 className="font-heading text-3xl font-bold text-foreground mb-3">Quote Request Submitted!</h2>
              <p className="text-muted-foreground mb-4">
                Thank you for your interest. Our team will review your request and get back to you within 24 hours.
              </p>
              <div className="bg-muted/50 rounded-xl p-4 mb-6">
                <p className="text-sm text-muted-foreground">Your reference number</p>
                <p className="font-mono font-bold text-foreground text-lg mt-1">{refNumber}</p>
              </div>
              <p className="text-sm text-muted-foreground mb-6">
                For urgent enquiries, call us directly at <a href="tel:+254700123456" className="text-primary font-medium">+254 700 123 456</a>
              </p>
              <Button onClick={() => setSubmitted(false)} variant="outline">Submit Another Request</Button>
            </motion.div>
          </div>
        </section>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-steel-900 to-steel-800 py-20">
        <div className="container text-center">
          <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">Free Quote</Badge>
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-white mb-4">
            Request a Free Quote
          </h1>
          <p className="text-white/70 max-w-xl mx-auto">
            Fill in your requirements below and our team will prepare a detailed quotation within 24 hours.
          </p>
        </div>
      </section>

      <section className="section-py bg-background">
        <div className="container">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Form */}
            <div className="lg:col-span-2">
              <div className="bg-card border border-border rounded-2xl p-8">
                <h2 className="font-heading text-2xl font-bold text-foreground mb-6">Your Requirements</h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <Label htmlFor="customerName">Full Name *</Label>
                      <Input id="customerName" placeholder="John Kamau" {...register("customerName")} />
                      {errors.customerName && <p className="text-xs text-red-500">{errors.customerName.message}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="customerPhone">Phone Number *</Label>
                      <Input id="customerPhone" placeholder="+254 700 000 000" {...register("customerPhone")} />
                      {errors.customerPhone && <p className="text-xs text-red-500">{errors.customerPhone.message}</p>}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <Label htmlFor="customerEmail">Email Address</Label>
                      <Input id="customerEmail" type="email" placeholder="john@example.com" {...register("customerEmail")} />
                      {errors.customerEmail && <p className="text-xs text-red-500">{errors.customerEmail.message}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="location">Project Location</Label>
                      <Input id="location" placeholder="e.g. Westlands, Nairobi" {...register("location")} />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <Label>Product of Interest</Label>
                      <Select defaultValue={prefilledProduct || undefined} onValueChange={(v) => setValue("productName", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a product..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="not-sure">Not sure yet</SelectItem>
                          {products?.items.map((p) => (
                            <SelectItem key={p.id} value={p.name}>{p.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="quantity">Quantity / Area</Label>
                      <Input id="quantity" placeholder="e.g. 50 sheets, 200 sq metres" {...register("quantity")} />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="projectDetails">Project Details</Label>
                    <Textarea
                      id="projectDetails"
                      placeholder="Describe your roofing project, any specific requirements, gauge preferences, colour choices, etc."
                      rows={4}
                      {...register("projectDetails")}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>Preferred Contact Method</Label>
                    <Select onValueChange={(v) => setValue("preferredContact", v as "phone" | "email" | "whatsapp")}>
                      <SelectTrigger>
                        <SelectValue placeholder="How should we contact you?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="phone">Phone Call</SelectItem>
                        <SelectItem value="whatsapp">WhatsApp</SelectItem>
                        <SelectItem value="email">Email</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button type="submit" size="lg" className="w-full" disabled={submitMutation.isPending}>
                    {submitMutation.isPending ? "Submitting..." : "Submit Quote Request"}
                    <FileText className="ml-2 w-4 h-4" />
                  </Button>
                </form>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-semibold text-foreground mb-4">What Happens Next?</h3>
                <div className="space-y-4">
                  {[
                    { step: "1", text: "Our team reviews your requirements within 2 hours." },
                    { step: "2", text: "A specialist calls you to clarify any details." },
                    { step: "3", text: "We send a detailed written quotation within 24 hours." },
                    { step: "4", text: "You confirm and we arrange delivery or installation." },
                  ].map((item) => (
                    <div key={item.step} className="flex gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                        {item.step}
                      </div>
                      <p className="text-sm text-muted-foreground">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                <h3 className="font-semibold text-foreground">Contact Us Directly</h3>
                <a href="tel:+254700123456" className="flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition-colors">
                  <Phone className="w-4 h-4 text-primary" /> +254 700 123 456
                </a>
                <a href="mailto:quotes@steelcrestmabati.co.ke" className="flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition-colors">
                  <Mail className="w-4 h-4 text-primary" /> quotes@steelcrestmabati.co.ke
                </a>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 text-primary" /> Industrial Area, Nairobi
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 text-primary" /> Mon–Fri: 7:30 AM – 5:30 PM
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
