import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Wifi, ParkingCircle, ShoppingBag, CreditCard, Accessibility, Shield,
  Trash2, Plus, WashingMachine, Wind, ImagePlus, X,
} from "lucide-react";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/sonner";
import { proService, type CreateLaundryPayload } from "@/services/pro.service";
import { STORAGE_BASE_URL } from "@/services/api";
import { ROUTES } from "@/routes";
import { cn } from "@/lib/utils";

const SERVICES_CONFIG = [
  { name: "Wi-Fi", Icon: Wifi },
  { name: "Parking", Icon: ParkingCircle },
  { name: "Lessive", Icon: ShoppingBag },
  { name: "CB", Icon: CreditCard },
  { name: "Accès PMR", Icon: Accessibility },
  { name: "Sécurité", Icon: Shield },
];

const DAYS = [
  { value: "monday", label: "Lundi" },
  { value: "tuesday", label: "Mardi" },
  { value: "wednesday", label: "Mercredi" },
  { value: "thursday", label: "Jeudi" },
  { value: "friday", label: "Vendredi" },
  { value: "saturday", label: "Samedi" },
  { value: "sunday", label: "Dimanche" },
];

const DEFAULT_HOURS = { startTime: "07:00", endTime: "22:00" };

type Machine = { uid: string; type: "washer" | "dryer"; capacity: string; price: string; duration: string };
type DayHours = { day: string; startTime: string; endTime: string };

const newMachineUid = () => Math.random().toString(36).slice(2);
const EMPTY_MACHINE = (): Machine => ({ uid: newMachineUid(), type: "washer", capacity: "", price: "", duration: "" });

export default function EditLaundry() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const photoInputRef = useRef<HTMLInputElement>(null);

  const [pageLoading, setPageLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncingWiLine, setIsSyncingWiLine] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [establishmentName, setEstablishmentName] = useState("");
  const [description, setDescription] = useState("");
  const [street, setStreet] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [city, setCity] = useState("");
  const [wiLineClientCode, setWiLineClientCode] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [showMachineForm, setShowMachineForm] = useState(false);
  const [newMachine, setNewMachine] = useState<Machine>(() => EMPTY_MACHINE());
  const [machineError, setMachineError] = useState("");
  const [isOpen24_7, setIsOpen24_7] = useState(false);
  const [openingHours, setOpeningHours] = useState<DayHours[]>(
    DAYS.map((d) => ({ day: d.value, ...DEFAULT_HOURS }))
  );
  const [existingPhotos, setExistingPhotos] = useState<{ id: number; url: string; name: string }[]>([]);
  const initialPhotoIds = useRef<number[]>([]);
  const [newPhotos, setNewPhotos] = useState<File[]>([]);
  const [newPhotoPreviews, setNewPhotoPreviews] = useState<string[]>([]);

  useEffect(() => {
    if (!id) return;
    proService.getLaundry(parseInt(id))
      .then((laundry) => {
        setEstablishmentName(laundry.establishmentName);
        setDescription(laundry.description ?? "");
        setStreet(laundry.address?.street ?? "");
        setZipCode(String(laundry.address?.zipCode ?? ""));
        setCity(laundry.address?.city ?? "");
        setWiLineClientCode(laundry.wiLineReference ? String(laundry.wiLineReference) : "");
        setSelectedServices(laundry.services);
        setMachines(laundry.machines.map((m) => ({
          uid: newMachineUid(),
          type: m.type,
          capacity: String(m.capacity),
          price: m.price,
          duration: String(m.duration),
        })));
        const loadedPhotos = laundry.photos ?? [];
        setExistingPhotos(loadedPhotos);
        initialPhotoIds.current = loadedPhotos.map((p) => p.id);
        if (laundry.isOpenTwentyFourSeven) {
          setIsOpen24_7(true);
        } else if (laundry.openingHours.length > 0) {
          const filled = DAYS.map((d) => {
            const found = laundry.openingHours.find((h) => h.day === d.value);
            return found ? { day: d.value, startTime: found.startTime, endTime: found.endTime } : { day: d.value, ...DEFAULT_HOURS };
          });
          setOpeningHours(filled);
        }
      })
      .catch(() => {
        toast.banner.error("Impossible de charger la laverie.");
        navigate(ROUTES.PROFESSIONAL.DASHBOARD);
      })
      .finally(() => setPageLoading(false));
  }, [id, navigate]);

  const toggleService = (name: string) => {
    setSelectedServices((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
  };

  const updateHours = (day: string, field: "startTime" | "endTime", value: string) => {
    setOpeningHours((prev) =>
      prev.map((h) => (h.day === day ? { ...h, [field]: value } : h))
    );
  };

  const addMachine = () => {
    setMachineError("");
    if (!newMachine.capacity || !newMachine.price || !newMachine.duration) {
      setMachineError("Remplissez tous les champs de la machine.");
      return;
    }
    setMachines((prev) => [...prev, newMachine]);
    setNewMachine(EMPTY_MACHINE());
    setShowMachineForm(false);
  };

  const removeMachine = (index: number) => {
    setMachines((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePhotoAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const valid = files.filter((f) => f.size <= 5 * 1024 * 1024 && ["image/jpeg", "image/png"].includes(f.type));
    if (valid.length !== files.length) {
      toast.banner.error("Photos invalides", { description: "JPG/PNG uniquement, max 5 Mo par photo." });
    }
    setNewPhotos((prev) => [...prev, ...valid]);
    setNewPhotoPreviews((prev) => [...prev, ...valid.map((f) => URL.createObjectURL(f))]);
    e.target.value = "";
  };

  const removeNewPhoto = (index: number) => {
    URL.revokeObjectURL(newPhotoPreviews[index]);
    setNewPhotos((prev) => prev.filter((_, i) => i !== index));
    setNewPhotoPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingPhoto = (id: number) => {
    setExistingPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!establishmentName.trim()) errs.establishmentName = "Nom requis.";
    if (!description.trim()) errs.description = "Description requise.";
    if (!street.trim()) errs.street = "Adresse requise.";
    if (!zipCode.trim()) errs.zipCode = "Code postal requis.";
    if (!city.trim()) errs.city = "Ville requise.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSyncWiLine = async () => {
    const serial = wiLineClientCode.trim();
    if (!serial) {
      toast.banner.error(t("wiline.serialRequired"));
      return;
    }

    if (machines.length > 0 && !window.confirm(t("wiline.replaceConfirm"))) {
      return;
    }

    setIsSyncingWiLine(true);
    try {
      const response = await proService.fetchWiLineMachines(serial);
      const syncedMachines: Machine[] = response.machines.map((machine) => ({
        uid: newMachineUid(),
        type: machine.type,
        capacity: String(machine.capacity),
        price: machine.price.toFixed(2),
        duration: String(machine.duration),
      }));

      setMachines(syncedMachines);
      setShowMachineForm(false);
      setMachineError("");

      toast.banner.success(t("wiline.syncSuccess"), {
        description: t("wiline.syncSuccessDescription", { count: syncedMachines.length }),
      });

      if (response.warnings.length > 0) {
        toast.banner.error(t("wiline.partialSync"), {
          description: t(response.warnings[0]),
        });
      }
    } catch (error) {
      toast.banner.error(t("wiline.syncError"), {
        description: error instanceof Error ? error.message : t("wiline.syncErrorDescription"),
      });
    } finally {
      setIsSyncingWiLine(false);
    }
  };

  const handleSubmit = async () => {
    if (!validate() || !id) return;

    const payload: CreateLaundryPayload = {
      establishmentName: establishmentName.trim(),
      description: description.trim(),
      street: street.trim(),
      zipCode: zipCode.trim(),
      city: city.trim(),
      country: "France",
      ...(wiLineClientCode.trim() && { wiLineClientCode: wiLineClientCode.trim() }),
      services: selectedServices,
      machines: machines.map((m) => ({
        type: m.type,
        capacity: parseInt(m.capacity),
        price: parseFloat(m.price),
        duration: parseInt(m.duration),
      })),
      openingHours,
      isOpenTwentyFourSeven: isOpen24_7,
    };

    setIsLoading(true);
    try {
      const currentIds = existingPhotos.map((p) => p.id);
      const photosChanged = newPhotos.length > 0 || currentIds.length !== initialPhotoIds.current.length;
      await proService.updateLaundry(parseInt(id), payload, newPhotos, photosChanged ? currentIds : undefined);
      toast.banner.success("Laverie mise à jour", {
        description: "Votre laverie est en attente de validation.",
        duration: 6000,
      });
      navigate(ROUTES.PROFESSIONAL.DASHBOARD);
    } catch (error) {
      toast.banner.error("Erreur", {
        description: error instanceof Error ? error.message : "Une erreur est survenue.",
      });
    } finally {
      setIsLoading(false);
    }
  };


  if (pageLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spinner className="size-10 text-primary" />
      </div>
    );
  }

  return (
    <>
      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <Spinner className="size-10 text-primary" />
        </div>
      )}

      <TopAppBar showBack onBack={() => navigate(ROUTES.PROFESSIONAL.DASHBOARD)} title="Modifier la laverie" />

      <main className="container flex flex-col gap-8 px-4 pb-8">

        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-bold">Informations Générales</h2>

          <Field>
            <FieldLabel>Nom de l'établissement</FieldLabel>
            <Input
              placeholder="Ex: Laverie du Centre"
              value={establishmentName}
              onChange={(e) => setEstablishmentName(e.target.value)}
              aria-invalid={!!errors.establishmentName}
            />
            <FieldError>{errors.establishmentName}</FieldError>
          </Field>

          <Field>
            <FieldLabel>Description</FieldLabel>
            <Textarea
              placeholder="Décrivez votre laverie..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              aria-invalid={!!errors.description}
              className="min-h-[96px] resize-none bg-white dark:bg-input/30"
            />
            <FieldError>{errors.description}</FieldError>
          </Field>

          <Field>
            <FieldLabel>Numéro et Nom de rue</FieldLabel>
            <Input
              placeholder="123 Rue de la République"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              aria-invalid={!!errors.street}
            />
            <FieldError>{errors.street}</FieldError>
          </Field>

          <div className="flex gap-3">
            <Field className="w-28 shrink-0">
              <FieldLabel>Code Postal</FieldLabel>
              <Input
                placeholder="75001"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                aria-invalid={!!errors.zipCode}
              />
              <FieldError>{errors.zipCode}</FieldError>
            </Field>
            <Field className="flex-1">
              <FieldLabel>Ville</FieldLabel>
              <Input
                placeholder="Paris"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-invalid={!!errors.city}
              />
              <FieldError>{errors.city}</FieldError>
            </Field>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">Intégration WI-LINE</h2>
          <div className="rounded-xl border border-border p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <FieldLabel className="mb-0">Code Client WI-LINE</FieldLabel>
              <span className="text-xs text-primary font-medium">Optionnel</span>
            </div>
            <Input
              placeholder="17415410EC125A03"
              value={wiLineClientCode}
              onChange={(e) => setWiLineClientCode(e.target.value)}
            />
            <Button type="button" variant="outline" onClick={handleSyncWiLine} disabled={isSyncingWiLine}>
              {isSyncingWiLine ? <Spinner className="size-4" /> : t("wiline.syncButton")}
            </Button>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">Liste des Machines</h2>

          {machines.length > 0 && (
            <div className="flex flex-col gap-2">
              {machines.map((m, i) => (
                <div key={m.uid} className="flex items-center gap-3 rounded-xl border border-border p-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {m.type === "washer" ? <WashingMachine className="size-5" /> : <Wind className="size-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">
                      {t(m.type === "washer" ? "api.equipment.washer_with_capacity" : "api.equipment.dryer_with_capacity", { capacity: m.capacity })}
                    </p>
                    <p className="text-xs text-muted-foreground">{m.price}€ • {m.duration} min</p>
                  </div>
                  <button type="button" onClick={() => removeMachine(i)} className="text-muted-foreground hover:text-destructive transition-colors cursor-pointer">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {showMachineForm && (
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 flex flex-col gap-3">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setNewMachine((m) => ({ ...m, type: "washer" }))}
                  className={cn("flex-1 flex items-center justify-center gap-2 rounded-lg border p-2.5 text-sm font-medium transition-colors cursor-pointer", newMachine.type === "washer" ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground")}
                >
                  <WashingMachine className="size-4" /> {t("api.equipment.washer")}
                </button>
                <button
                  type="button"
                  onClick={() => setNewMachine((m) => ({ ...m, type: "dryer" }))}
                  className={cn("flex-1 flex items-center justify-center gap-2 rounded-lg border p-2.5 text-sm font-medium transition-colors cursor-pointer", newMachine.type === "dryer" ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground")}
                >
                  <Wind className="size-4" /> {t("api.equipment.dryer")}
                </button>
              </div>

              <div className="flex gap-3">
                <Field className="flex-1">
                  <FieldLabel>Capacité (kg)</FieldLabel>
                  <Input type="number" min="1" placeholder="8" value={newMachine.capacity} onChange={(e) => setNewMachine((m) => ({ ...m, capacity: e.target.value }))} />
                </Field>
                <Field className="flex-1">
                  <FieldLabel>Prix (€)</FieldLabel>
                  <Input type="number" min="0" step="0.01" placeholder="5.00" value={newMachine.price} onChange={(e) => setNewMachine((m) => ({ ...m, price: e.target.value }))} />
                </Field>
                <Field className="flex-1">
                  <FieldLabel>Durée (min)</FieldLabel>
                  <Input type="number" min="1" placeholder="45" value={newMachine.duration} onChange={(e) => setNewMachine((m) => ({ ...m, duration: e.target.value }))} />
                </Field>
              </div>

              {machineError && <p className="text-xs text-destructive">{machineError}</p>}

              <div className="flex gap-2">
                <Button size="sm" onClick={addMachine} className="flex-1">Ajouter</Button>
                <Button size="sm" variant="outline" onClick={() => { setShowMachineForm(false); setMachineError(""); }} className="flex-1">Annuler</Button>
              </div>
            </div>
          )}

          {!showMachineForm && (
            <button
              type="button"
              onClick={() => setShowMachineForm(true)}
              className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary/40 py-3 text-sm font-medium text-primary hover:bg-primary/5 transition-colors cursor-pointer"
            >
              <Plus className="size-4" /> Ajouter une machine
            </button>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">Services</h2>
          <div className="grid grid-cols-2 gap-2">
            {SERVICES_CONFIG.map(({ name, Icon }) => {
              const active = selectedServices.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => toggleService(name)}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition-colors cursor-pointer",
                    active ? "border-primary bg-primary/10 text-primary" : "border-border text-foreground"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="size-4" />
                    {name}
                  </span>
                  <span className={cn("flex size-5 items-center justify-center rounded border-2 transition-colors shrink-0", active ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                    {active && <span className="text-[10px] font-bold">✓</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Horaires</h2>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Ouvert 24/7</span>
              <Switch checked={isOpen24_7} onCheckedChange={setIsOpen24_7} />
            </div>
          </div>

          {!isOpen24_7 && (
            <>
              <div className="flex flex-col gap-2">
                {DAYS.map(({ value, label }) => {
                  const hours = openingHours.find((h) => h.day === value)!;
                  return (
                    <div key={value} className="flex items-center gap-3">
                      <span className="w-20 shrink-0 text-sm font-medium">{label}</span>
                      <Input
                        type="time"
                        value={hours.startTime}
                        onChange={(e) => updateHours(value, "startTime", e.target.value)}
                        className="flex-1 text-sm"
                      />
                      <span className="text-muted-foreground">-</span>
                      <Input
                        type="time"
                        value={hours.endTime}
                        onChange={(e) => updateHours(value, "endTime", e.target.value)}
                        className="flex-1 text-sm"
                      />
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">Photos</h2>
          <div className="grid grid-cols-3 gap-2">
            {existingPhotos.map((p) => (
              <div key={p.id} className="relative aspect-square rounded-xl overflow-hidden bg-muted">
                <img src={`${STORAGE_BASE_URL}${p.url}`} alt={p.name} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeExistingPhoto(p.id)}
                  className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-black/60 text-white cursor-pointer"
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}
            {newPhotoPreviews.map((src, i) => (
              <div key={src} className="relative aspect-square rounded-xl overflow-hidden bg-muted">
                <img src={src} alt={`Aperçu ${i + 1}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeNewPhoto(i)}
                  className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-black/60 text-white cursor-pointer"
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="aspect-square flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              <ImagePlus className="size-5" />
              <span className="text-xs">Ajouter</span>
            </button>
          </div>
          <p className="text-xs text-muted-foreground">Formats acceptés : JPG, PNG (max 5 Mo).</p>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/jpeg,image/png"
            multiple
            className="hidden"
            onChange={handlePhotoAdd}
          />
        </section>

        <Button size="lg" className="w-full" onClick={handleSubmit} disabled={isLoading}>
          Enregistrer les modifications
        </Button>
      </main>
    </>
  );
}
