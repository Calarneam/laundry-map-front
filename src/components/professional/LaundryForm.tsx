import { useEffect, useRef, useState, type ComponentType, type SVGProps } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  Wifi, ParkingCircle, ShoppingBag, CreditCard, Accessibility, Shield,
  Trash2, Plus, WashingMachine, Wind, ImagePlus, X, Pencil, Tag, Coins, Banknote,
  Globe,
} from "lucide-react";
import { FacebookIcon, InstagramIcon, XIcon, LinkedinIcon } from "@/components/ui/brand-icons";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { proService, type CreateLaundryPayload } from "@/services/pro.service";
import { geocodingService, type GeocodingSuggestion } from "@/services/geocoding.service";
import { referenceDataService } from "@/services/reference-data.service";
import { cn } from "@/lib/utils";
import { type SocialLinkKey } from "@/types/laundry";

const DEFAULT_SERVICE_ICON = Tag;
const SERVICE_ICON_BY_NAME: Record<string, typeof Wifi> = {
  "Wi-Fi": Wifi,
  "Parking": ParkingCircle,
  "Lessive": ShoppingBag,
  "CB": CreditCard,
  "Accès PMR": Accessibility,
  "Sécurité": Shield,
};

const PAYMENT_METHOD_ICON_BY_NAME: Record<string, typeof Wifi> = {
  "Carte bancaire": CreditCard,
  "Espèces": Banknote,
  "Pièces": Coins,
};

const PAYMENT_METHOD_LABEL_KEY_BY_NAME: Record<string, string> = {
  "Carte bancaire": "laundryList.paymentCard",
  "Espèces": "laundryList.paymentCash",
  "Pièces": "laundryList.paymentCoins",
};

const DAYS = [
  { value: "monday" },
  { value: "tuesday" },
  { value: "wednesday" },
  { value: "thursday" },
  { value: "friday" },
  { value: "saturday" },
  { value: "sunday" },
];

const DEFAULT_HOURS = { startTime: "07:00", endTime: "22:00" };


const SOCIAL_FIELDS: ReadonlyArray<{
  key: SocialLinkKey;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  labelKey: string;
  placeholder: string;
  /** Domaines autorisés (vide = n'importe quel domaine, ex. site web). */
  hosts: readonly string[];
}> = [
  { key: "website", icon: Globe, labelKey: "professionalLaundryForm.socialLinks.website", placeholder: "https://ma-laverie.fr", hosts: [] },
  { key: "facebook", icon: FacebookIcon, labelKey: "professionalLaundryForm.socialLinks.facebook", placeholder: "https://facebook.com/ma-laverie", hosts: ["facebook.com", "fb.com", "fb.me"] },
  { key: "instagram", icon: InstagramIcon, labelKey: "professionalLaundryForm.socialLinks.instagram", placeholder: "https://instagram.com/ma-laverie", hosts: ["instagram.com", "instagr.am"] },
  { key: "x", icon: XIcon, labelKey: "professionalLaundryForm.socialLinks.x", placeholder: "https://x.com/ma-laverie", hosts: ["x.com", "twitter.com"] },
  { key: "linkedin", icon: LinkedinIcon, labelKey: "professionalLaundryForm.socialLinks.linkedin", placeholder: "https://linkedin.com/company/ma-laverie", hosts: ["linkedin.com", "lnkd.in"] },
];

const EMPTY_SOCIAL_LINKS: Record<SocialLinkKey, string> = {
  website: "",
  facebook: "",
  instagram: "",
  x: "",
  linkedin: "",
};

const isValidHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

/**
 * Vérifie que l'hôte de l'URL correspond à un domaine autorisé (ou un sous-domaine).
 * Empêche `facebook.com.evil.com` (sous-domaine d'evil.com) et `evilfacebook.com`.
 * `hosts` vide => aucune restriction de domaine (ex. site web).
 */
const matchesAllowedHost = (value: string, hosts: readonly string[]): boolean => {
  if (hosts.length === 0) return true;
  let host: string;
  try {
    host = new URL(value).hostname.toLowerCase();
  } catch {
    return false;
  }
  if (host.startsWith("www.")) host = host.slice(4);
  return hosts.some((domain) => host === domain || host.endsWith(`.${domain}`));
};

type MachineForm = { type: "washer" | "dryer"; capacity: string; price: string; duration: string };
type NewMachine = MachineForm & { uid: string };
type DayHours = { day: string; startTime: string; endTime: string };

const newMachineUid = () => Math.random().toString(36).slice(2);
const EMPTY_MACHINE = (): NewMachine => ({ uid: newMachineUid(), type: "washer", capacity: "", price: "", duration: "" });

export interface LaundryFormInitialData {
  establishmentName: string;
  description: string;
  fullAddressInput?: string;
  street: string;
  zipCode: string;
  city: string;
  wiLineClientCode: string;
  contactPhone?: string;
  socialLinks?: Partial<Record<SocialLinkKey, string | null>>;
  selectedServices: string[];
  selectedPaymentMethods: string[];
  machines: MachineForm[];
  isOpenTwentyFourSeven: boolean;
  openingHours: DayHours[];
}

export interface ExistingPhoto {
  id: number;
  url: string;
  name: string;
}

export interface LaundryFormSubmitData {
  payload: CreateLaundryPayload;
  newPhotos: File[];
  keptExistingPhotoIds: number[];
}

interface LaundryFormValues {
  establishmentName: string;
  description: string;
  fullAddressInput: string;
  street: string;
  zipCode: string;
  city: string;
  wiLineClientCode: string;
  socialLinks: Record<SocialLinkKey, string>;
  selectedServices: string[];
  selectedPaymentMethods: string[];
  machines: MachineForm[];
  isOpenTwentyFourSeven: boolean;
  openingHours: DayHours[];
}

interface LaundryFormProps {
  title: string;
  submitLabel: string;
  onBack: () => void;
  onSubmit: (data: LaundryFormSubmitData) => Promise<void>;
  initialData?: LaundryFormInitialData;
  initialExistingPhotos?: ExistingPhoto[];
  showWiLineHelper?: boolean;
}

const DEFAULT_INITIAL_DATA: LaundryFormInitialData = {
  establishmentName: "",
  description: "",
  fullAddressInput: "",
  street: "",
  zipCode: "",
  city: "",
  wiLineClientCode: "",
  socialLinks: { ...EMPTY_SOCIAL_LINKS },
  selectedServices: [],
  selectedPaymentMethods: [],
  machines: [],
  isOpenTwentyFourSeven: false,
  openingHours: DAYS.map((d) => ({ day: d.value, ...DEFAULT_HOURS })),
};

export function LaundryForm({
  title,
  submitLabel,
  onBack,
  onSubmit,
  initialData = DEFAULT_INITIAL_DATA,
  initialExistingPhotos = [],
  showWiLineHelper = true,
}: LaundryFormProps) {
  const { t, i18n } = useTranslation();
  const [availableServices, setAvailableServices] = useState<string[]>([]);
  const [availablePaymentMethods, setAvailablePaymentMethods] = useState<string[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [paymentMethodsLoading, setPaymentMethodsLoading] = useState(true);
  const formRef = useRef<HTMLFormElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const submitErrorRef = useRef<HTMLParagraphElement>(null);
  const isApplyingSuggestionRef = useRef(false);
  const addressBlurTimeoutRef = useRef<number | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSyncingWiLine, setIsSyncingWiLine] = useState(false);
  const [showMachineForm, setShowMachineForm] = useState(false);
  const [editingMachineIndex, setEditingMachineIndex] = useState<number | null>(null);
  const [newMachine, setNewMachine] = useState<NewMachine>(() => EMPTY_MACHINE());
  const [machineError, setMachineError] = useState("");
  const [existingPhotos, setExistingPhotos] = useState<ExistingPhoto[]>(initialExistingPhotos);
  const [newPhotos, setNewPhotos] = useState<File[]>([]);
  const [newPhotoPreviews, setNewPhotoPreviews] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [wiLineFeedback, setWiLineFeedback] = useState<null | { type: "success" | "warning" | "error"; message: string }>(null);
  const [addressSuggestions, setAddressSuggestions] = useState<GeocodingSuggestion[]>([]);
  const [activeAddressSuggestionIndex, setActiveAddressSuggestionIndex] = useState(-1);
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressError, setAddressError] = useState("");
  const [selectedCoordinates, setSelectedCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);
  const [scheduleErrorIndexes, setScheduleErrorIndexes] = useState<number[]>([]);

  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<LaundryFormValues>({
    mode: "onChange",
    defaultValues: {
      establishmentName: initialData.establishmentName,
      description: initialData.description,
      fullAddressInput: initialData.fullAddressInput ?? [initialData.street, initialData.zipCode, initialData.city].filter(Boolean).join(", "),
      street: initialData.street,
      zipCode: initialData.zipCode,
      city: initialData.city,
      wiLineClientCode: initialData.wiLineClientCode,
      socialLinks: {
        website: initialData.socialLinks?.website ?? "",
        facebook: initialData.socialLinks?.facebook ?? "",
        instagram: initialData.socialLinks?.instagram ?? "",
        x: initialData.socialLinks?.x ?? "",
        linkedin: initialData.socialLinks?.linkedin ?? "",
      },
      selectedServices: initialData.selectedServices,
      selectedPaymentMethods: initialData.selectedPaymentMethods,
      machines: initialData.machines,
      isOpenTwentyFourSeven: initialData.isOpenTwentyFourSeven,
      openingHours: initialData.openingHours.length > 0 ? initialData.openingHours : DAYS.map((d) => ({ day: d.value, ...DEFAULT_HOURS })),
    },
  });

  useEffect(() => {
    let cancelled = false;
    referenceDataService
      .listServices()
      .then((services) => {
        if (cancelled) return;
        setAvailableServices(services);
      })
      .catch(() => {
        if (cancelled) return;
        setAvailableServices([]);
      })
      .finally(() => {
        if (cancelled) return;
        setServicesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    referenceDataService
      .listPaymentMethods()
      .then((paymentMethods) => {
        if (cancelled) return;
        setAvailablePaymentMethods(paymentMethods);
      })
      .catch(() => {
        if (cancelled) return;
        setAvailablePaymentMethods([]);
      })
      .finally(() => {
        if (cancelled) return;
        setPaymentMethodsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const { fields: machineFields, append: appendMachine, remove: removeMachine, update: updateMachine } = useFieldArray({
    control,
    name: "machines",
  });

  const {
    fields: openingHourFields,
    append: appendOpeningHour,
    remove: removeOpeningHour,
  } = useFieldArray({
    control,
    name: "openingHours",
  });

  const selectedServices = useWatch({
    control,
    name: "selectedServices",
    defaultValue: initialData.selectedServices,
  });
  const selectedPaymentMethods = useWatch({
    control,
    name: "selectedPaymentMethods",
    defaultValue: initialData.selectedPaymentMethods,
  });
  const isOpen24_7 = useWatch({
    control,
    name: "isOpenTwentyFourSeven",
    defaultValue: initialData.isOpenTwentyFourSeven,
  });

  const watchedFullAddressInput = useWatch({
    control,
    name: "fullAddressInput",
    defaultValue: initialData.fullAddressInput ?? [initialData.street, initialData.zipCode, initialData.city].filter(Boolean).join(", "),
  });

  const watchedStreet = useWatch({
    control,
    name: "street",
    defaultValue: initialData.street,
  });

  const watchedZipCode = useWatch({
    control,
    name: "zipCode",
    defaultValue: initialData.zipCode,
  });

  const watchedCity = useWatch({
    control,
    name: "city",
    defaultValue: initialData.city,
  });

  useEffect(() => {
    return () => {
      newPhotoPreviews.forEach((url) => URL.revokeObjectURL(url));
      if (addressBlurTimeoutRef.current !== null) {
        window.clearTimeout(addressBlurTimeoutRef.current);
      }
    };
  }, [newPhotoPreviews]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (addressSuggestions.length === 0) {
        setActiveAddressSuggestionIndex(-1);
        return;
      }

      setActiveAddressSuggestionIndex((currentIndex) => {
        if (currentIndex < 0 || currentIndex >= addressSuggestions.length) {
          return 0;
        }
        return currentIndex;
      });
    }, 0);

    return () => {
      window.clearTimeout(id);
    };
  }, [addressSuggestions]);

  useEffect(() => {
    if (isApplyingSuggestionRef.current) {
      isApplyingSuggestionRef.current = false;
      return;
    }
    setSelectedCoordinates(null);
  }, [watchedFullAddressInput, watchedStreet, watchedZipCode, watchedCity]);

  useEffect(() => {
    const fullAddress = watchedFullAddressInput.trim();
    if (fullAddress.length < 3) {
      const id = window.setTimeout(() => {
        setAddressSuggestions([]);
        setAddressLoading(false);
        setAddressError("");
      }, 0);

      return () => {
        window.clearTimeout(id);
      };
    }

    const query = [fullAddress, "France"]
      .filter(Boolean)
      .join(" ");

    let isCancelled = false;
    let controller: AbortController | null = null;

    const debounceId = setTimeout(() => {
      if (isCancelled) return;

      setAddressError("");
      controller = new AbortController();
      setAddressLoading(true);

      const timeoutId = setTimeout(() => controller?.abort(), 6000);

      geocodingService
        .autocompleteAddress(query, controller.signal, i18n.language)
        .then((suggestions) => {
          if (isCancelled) return;
          setAddressSuggestions(suggestions);
        })
        .catch(() => {
          if (isCancelled || controller?.signal.aborted) return;
          setAddressSuggestions([]);
          setAddressError(t("location.networkError"));
        })
        .finally(() => {
          clearTimeout(timeoutId);
          if (!isCancelled) {
            setAddressLoading(false);
          }
        });
    }, 350);

    return () => {
      isCancelled = true;
      clearTimeout(debounceId);
      controller?.abort();
    };
  }, [watchedFullAddressInput, i18n.language, t]);

  const applyAddressSuggestion = (suggestion: GeocodingSuggestion, shouldDirty = true) => {
    isApplyingSuggestionRef.current = true;
    setValue("fullAddressInput", suggestion.displayName, { shouldDirty, shouldValidate: true });
    if (suggestion.street) {
      setValue("street", suggestion.street, { shouldDirty, shouldValidate: true });
    }
    if (suggestion.zipCode) {
      setValue("zipCode", suggestion.zipCode, { shouldDirty, shouldValidate: true });
    }
    if (suggestion.city) {
      setValue("city", suggestion.city, { shouldDirty, shouldValidate: true });
    }

    setSelectedCoordinates({ latitude: suggestion.latitude, longitude: suggestion.longitude });
    setAddressSuggestions([]);
    setActiveAddressSuggestionIndex(-1);
    setAddressError("");
  };

  const clearAddressSuggestionsWithDelay = () => {
    if (addressBlurTimeoutRef.current !== null) {
      window.clearTimeout(addressBlurTimeoutRef.current);
    }

    addressBlurTimeoutRef.current = window.setTimeout(() => {
      setAddressSuggestions([]);
      setActiveAddressSuggestionIndex(-1);
      addressBlurTimeoutRef.current = null;
    }, 120);
  };

  const cancelAddressSuggestionsClear = () => {
    if (addressBlurTimeoutRef.current !== null) {
      window.clearTimeout(addressBlurTimeoutRef.current);
      addressBlurTimeoutRef.current = null;
    }
  };

  const handleAddressInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (addressSuggestions.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveAddressSuggestionIndex((index) => (index + 1) % addressSuggestions.length);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveAddressSuggestionIndex((index) => (index <= 0 ? addressSuggestions.length - 1 : index - 1));
      return;
    }

    if (event.key === "Enter" && activeAddressSuggestionIndex >= 0) {
      event.preventDefault();
      const suggestion = addressSuggestions[activeAddressSuggestionIndex];
      if (suggestion) {
        applyAddressSuggestion(suggestion);
      }
      return;
    }

    if (event.key === "Escape") {
      setAddressSuggestions([]);
      setActiveAddressSuggestionIndex(-1);
    }
  };

  const toggleService = (name: string) => {
    const current = getValues("selectedServices") ?? [];
    const next = current.includes(name)
      ? current.filter((s) => s !== name)
      : [...current, name];

    setValue("selectedServices", next, { shouldDirty: true, shouldValidate: true });
  };

  const togglePaymentMethod = (name: string) => {
    const current = getValues("selectedPaymentMethods") ?? [];
    const next = current.includes(name)
      ? current.filter((method) => method !== name)
      : [...current, name];

    setValue("selectedPaymentMethods", next, { shouldDirty: true, shouldValidate: true });
  };

  const addOpeningHourForDay = (day: string) => {
    appendOpeningHour({ day, ...DEFAULT_HOURS });
  };

  const removeOpeningHourForDay = (index: number) => {
    removeOpeningHour(index);
    setScheduleErrorIndexes((previous) => previous.filter((item) => item !== index).map((item) => (item > index ? item - 1 : item)));
  };

  const toMinutes = (value: string) => {
    const [hours, minutes] = value.split(":").map((chunk) => Number.parseInt(chunk, 10));
    if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
    return hours * 60 + minutes;
  };

  const validateSchedule = (openingHours: DayHours[]) => {
    const invalidIndexes = new Set<number>();
    const normalized = openingHours
      .map((hours, index) => ({
        index,
        day: hours.day,
        startTime: hours.startTime.trim(),
        endTime: hours.endTime.trim(),
      }))
      .filter((hours) => hours.day && hours.startTime && hours.endTime);

    if (normalized.length === 0) {
      return {
        cleanedOpeningHours: normalized,
        errorKey: "professionalLaundryForm.schedule.atLeastOneSlot",
        errorIndexes: [] as number[],
      };
    }

    for (const slot of normalized) {
      const startMinutes = toMinutes(slot.startTime);
      const endMinutes = toMinutes(slot.endTime);
      if (startMinutes === null || endMinutes === null || startMinutes >= endMinutes) {
        invalidIndexes.add(slot.index);
      }
    }

    if (invalidIndexes.size > 0) {
      return {
        cleanedOpeningHours: normalized,
        errorKey: "professionalLaundryForm.schedule.invalidSlot",
        errorIndexes: [...invalidIndexes],
      };
    }

    for (const day of DAYS.map((entry) => entry.value)) {
      const daySlots = normalized
        .filter((hours) => hours.day === day)
        .map((hours) => ({
          ...hours,
          startMinutes: toMinutes(hours.startTime) ?? 0,
          endMinutes: toMinutes(hours.endTime) ?? 0,
        }))
        .sort((a, b) => a.startMinutes - b.startMinutes);

      for (let index = 1; index < daySlots.length; index += 1) {
        const previousSlot = daySlots[index - 1];
        const currentSlot = daySlots[index];
        if (currentSlot.startMinutes < previousSlot.endMinutes) {
          invalidIndexes.add(previousSlot.index);
          invalidIndexes.add(currentSlot.index);
        }
      }
    }

    if (invalidIndexes.size > 0) {
      return {
        cleanedOpeningHours: normalized,
        errorKey: "professionalLaundryForm.schedule.overlap",
        errorIndexes: [...invalidIndexes],
      };
    }

    return {
      cleanedOpeningHours: normalized,
      errorKey: null,
      errorIndexes: [] as number[],
    };
  };

  const addMachine = () => {
    setMachineError("");
    if (!newMachine.capacity || !newMachine.price || !newMachine.duration) {
      setMachineError(t("professionalLaundryForm.machine.fillAllFields"));
      return;
    }

    const payload = {
      type: newMachine.type,
      capacity: newMachine.capacity,
      price: newMachine.price,
      duration: newMachine.duration,
    };

    if (editingMachineIndex !== null) {
      updateMachine(editingMachineIndex, payload);
    } else {
      appendMachine(payload);
    }

    setNewMachine(EMPTY_MACHINE());
    setShowMachineForm(false);
    setEditingMachineIndex(null);
  };

  const startEditMachine = (index: number) => {
    const machine = getValues(`machines.${index}` as const);
    if (!machine) return;

    setNewMachine({
      uid: newMachineUid(),
      type: machine.type,
      capacity: String(machine.capacity),
      price: String(machine.price),
      duration: String(machine.duration),
    });
    setMachineError("");
    setEditingMachineIndex(index);
    setShowMachineForm(true);
  };

  const cancelMachineForm = () => {
    setShowMachineForm(false);
    setMachineError("");
    setNewMachine(EMPTY_MACHINE());
    setEditingMachineIndex(null);
  };

  const handlePhotoAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const valid = files.filter((f) => f.size <= 5 * 1024 * 1024 && ["image/jpeg", "image/png"].includes(f.type));
    if (valid.length !== files.length) {
      setPhotoError(t("professionalLaundryForm.photos.invalidFormat"));
    } else {
      setPhotoError("");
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

  const scrollToFirstInvalidField = () => {
    requestAnimationFrame(() => {
      const firstInvalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      if (!firstInvalid) return;
      firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
      if ("focus" in firstInvalid) firstInvalid.focus();
    });
  };

  const handleSyncWiLine = async () => {
    const serial = getValues("wiLineClientCode").trim();
    if (!serial) {
      setWiLineFeedback({ type: "error", message: t("wiline.serialRequired") });
      return;
    }

    setWiLineFeedback(null);
    setIsSyncingWiLine(true);
    try {
      const response = await proService.fetchWiLineDetails(serial);

      const setIfEmpty = (field: "establishmentName" | "street" | "zipCode" | "city", incoming: string) => {
        if (!incoming) return;
        if (!getValues(field).trim()) {
          setValue(field, incoming, { shouldDirty: true, shouldValidate: true });
        }
      };

      setIfEmpty("establishmentName", response.details.establishmentName);
      setIfEmpty("street", response.details.street);
      setIfEmpty("zipCode", response.details.zipCode);
      setIfEmpty("city", response.details.city);

      const wiLineAddressQuery = [
        response.details.street,
        response.details.zipCode,
        response.details.city,
        response.details.country || "France",
      ]
        .filter((value) => Boolean(value?.trim()))
        .join(" ");

      if (wiLineAddressQuery.trim()) {
        try {
          const wiLineSuggestion = await geocodingService.geocodeAddress(wiLineAddressQuery, undefined, i18n.language);
          if (wiLineSuggestion) {
            applyAddressSuggestion(wiLineSuggestion);
          }
        } catch {
          // keep WI-LINE data even if geocoding fails
        }
      }

      const syncedMachines: MachineForm[] = response.machines.map((machine) => ({
        type: machine.type,
        capacity: String(machine.capacity),
        price: machine.price.toFixed(2),
        duration: String(machine.duration),
      }));

      setValue("machines", syncedMachines, { shouldDirty: true, shouldValidate: true });
      setShowMachineForm(false);
      setMachineError("");

      if (response.warnings.length > 0) {
        setWiLineFeedback({
          type: "warning",
          message: `${t("wiline.partialSync")} - ${t(response.warnings[0])}`,
        });
      } else {
        setWiLineFeedback({
          type: "success",
          message: t("wiline.syncSuccessDescription", { count: syncedMachines.length }),
        });
      }
    } catch (error) {
      setWiLineFeedback({
        type: "error",
        message: error instanceof Error ? error.message : t("wiline.syncErrorDescription"),
      });
    } finally {
      setIsSyncingWiLine(false);
    }
  };

  const onSubmitForm = async (data: LaundryFormValues) => {
    setSubmitError("");

    const initialStreet = getValues("street").trim();
    const initialZipCode = getValues("zipCode").trim();
    const initialCity = getValues("city").trim();

    const fullAddress = [
      data.fullAddressInput.trim() || [initialStreet, initialZipCode, initialCity].filter(Boolean).join(" "),
      "France",
    ]
      .filter(Boolean)
      .join(" ");

    let coordinates = selectedCoordinates;
    if (!coordinates) {
      try {
        const geocodedAddress = await geocodingService.geocodeAddress(fullAddress, undefined, i18n.language);
        if (!geocodedAddress) {
          setSubmitError(t("professionalLaundryForm.address.geocodeNoMatch"));
          return;
        }
        applyAddressSuggestion(geocodedAddress);
        coordinates = {
          latitude: geocodedAddress.latitude,
          longitude: geocodedAddress.longitude,
        };
        setSelectedCoordinates(coordinates);
      } catch {
        setSubmitError(t("professionalLaundryForm.address.geocodeNetworkError"));
        return;
      }
    }

    const street = getValues("street").trim();
    const zipCode = getValues("zipCode").trim();
    const city = getValues("city").trim();

    if (!street || !zipCode || !city) {
      setSubmitError(t("professionalLaundryForm.address.incomplete"));
      return;
    }

    if (!data.isOpenTwentyFourSeven) {
      const scheduleValidation = validateSchedule(data.openingHours);
      if (scheduleValidation.errorKey) {
        setScheduleErrorIndexes(scheduleValidation.errorIndexes);
        setSubmitError(t(scheduleValidation.errorKey));
        return;
      }

      setScheduleErrorIndexes([]);
    }

    const openingHoursPayload = data.isOpenTwentyFourSeven
      ? data.openingHours
      : validateSchedule(data.openingHours).cleanedOpeningHours.map((hours) => ({
        day: hours.day,
        startTime: hours.startTime,
        endTime: hours.endTime,
      }));

    const socialLinks = SOCIAL_FIELDS.reduce<Record<string, string>>((acc, { key }) => {
      const value = (data.socialLinks?.[key] ?? "").trim();
      if (value) {
        acc[key] = value;
      }
      return acc;
    }, {});

    const payload: CreateLaundryPayload = {
      establishmentName: data.establishmentName.trim(),
      description: data.description.trim(),
      street,
      zipCode,
      city,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      country: "France",
      ...(data.wiLineClientCode.trim() && { wiLineClientCode: data.wiLineClientCode.trim() }),
      socialLinks,
      services: data.selectedServices,
      paymentMethods: data.selectedPaymentMethods,
      machines: data.machines.map((m) => ({
        type: m.type,
        capacity: parseInt(m.capacity, 10),
        price: parseFloat(m.price),
        duration: parseInt(m.duration, 10),
      })),
      openingHours: openingHoursPayload,
      isOpenTwentyFourSeven: data.isOpenTwentyFourSeven,
    };

    setIsSubmitting(true);
    try {
      await onSubmit({
        payload,
        newPhotos,
        keptExistingPhotoIds: existingPhotos.map((photo) => photo.id),
      });
    } catch (error) {
      setSubmitError(error instanceof Error ? t(error.message, { defaultValue: error.message }) : t("professionalLaundryForm.submit.genericError"));
      requestAnimationFrame(() => {
        submitErrorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const fullAddressInputRegistration = register("fullAddressInput", {
    validate: (v) => v.trim().length > 0 || t("professionalLaundryForm.validation.streetRequired"),
  });

  const renderMachineForm = () => (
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
        <Button size="sm" type="button" onClick={addMachine} className="flex-1">{editingMachineIndex !== null ? "Enregistrer" : "Ajouter"}</Button>
        <Button size="sm" type="button" variant="outline" onClick={cancelMachineForm} className="flex-1">Annuler</Button>
      </div>
    </div>
  );

  return (
    <>
      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <Spinner className="size-10 text-primary" />
        </div>
      )}

      <TopAppBar showBack onBack={onBack} title={title} />

      <form
        ref={formRef}
        className="container flex flex-col gap-8 px-4 pb-8"
        // eslint-disable-next-line react-hooks/refs
        onSubmit={handleSubmit(onSubmitForm, scrollToFirstInvalidField)}
        noValidate
      >
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">{t("professionalLaundryForm.sections.wiline")}</h2>
          <div className="rounded-xl border border-border p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <FieldLabel className="mb-0">Code Client WI-LINE</FieldLabel>
              <span className="text-xs text-primary font-medium">Optionnel</span>
            </div>
            <Input placeholder="17415410EC125A03" {...register("wiLineClientCode")} />
            <Button type="button" variant="outline" onClick={handleSyncWiLine} disabled={isSyncingWiLine}>
              {isSyncingWiLine ? <Spinner className="size-4" /> : t("wiline.syncButton")}
            </Button>
            {wiLineFeedback && (
              <p
                className={cn(
                  "text-xs",
                  wiLineFeedback.type === "error" && "text-destructive",
                  wiLineFeedback.type === "warning" && "text-amber-600",
                  wiLineFeedback.type === "success" && "text-emerald-700"
                )}
              >
                {wiLineFeedback.message}
              </p>
            )}
            {showWiLineHelper && <p className="text-xs text-primary/80">{t("wiline.helper")}</p>}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-bold">{t("professionalLaundryForm.sections.general")}</h2>

          <Field>
            <FieldLabel>{t("professionalLaundryForm.general.establishmentNameLabel")}</FieldLabel>
            <Input
              placeholder="Ex: Laverie du Centre"
              aria-invalid={!!errors.establishmentName}
              {...register("establishmentName", {
                validate: (v) => v.trim().length > 0 || t("professionalLaundryForm.validation.establishmentNameRequired"),
              })}
            />
            <FieldError>{errors.establishmentName?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel>Description</FieldLabel>
            <Textarea
              placeholder="Décrivez votre laverie (ambiance, localisation, atouts)..."
              aria-invalid={!!errors.description}
              className="min-h-24 resize-none bg-white dark:bg-input/30"
              {...register("description", {
                validate: (v) => v.trim().length > 0 || t("professionalLaundryForm.validation.descriptionRequired"),
              })}
            />
            <FieldError>{errors.description?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel>{t("professionalLaundryForm.address.fullAddressLabel")}</FieldLabel>
            <Input
              placeholder={t("professionalLaundryForm.address.fullAddressPlaceholder")}
              aria-invalid={!!errors.fullAddressInput}
              {...fullAddressInputRegistration}
              onFocus={cancelAddressSuggestionsClear}
              onBlur={(event) => {
                fullAddressInputRegistration.onBlur(event);
                clearAddressSuggestionsWithDelay();
              }}
              onKeyDown={handleAddressInputKeyDown}
            />
            <FieldError>{errors.fullAddressInput?.message}</FieldError>

            {addressLoading && <p className="text-xs text-muted-foreground mt-1">{t("professionalLaundryForm.address.loading")}</p>}
            {addressError && <p className="text-xs text-destructive mt-1">{addressError}</p>}
            {addressSuggestions.length > 0 && (
              <ul className="mt-2 rounded-lg border border-border bg-background max-h-48 overflow-auto">
                {addressSuggestions.map((suggestion, index) => (
                  <li key={`${suggestion.latitude}-${suggestion.longitude}-${suggestion.displayName}`}>
                    <button
                      type="button"
                      className={cn(
                        "w-full px-3 py-2 text-left text-sm transition-colors",
                        activeAddressSuggestionIndex === index ? "bg-muted" : "hover:bg-muted"
                      )}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => applyAddressSuggestion(suggestion)}
                    >
                      {suggestion.displayName}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-muted-foreground mt-1">{t("professionalLaundryForm.address.autoFilledHint")}</p>
          </Field>

          <div className="flex gap-3">
            <Field className="w-28 shrink-0">
              <FieldLabel>{t("professionalLaundryForm.address.zipCodeLabel")}</FieldLabel>
              <Input
                placeholder="75001"
                disabled
                {...register("zipCode")}
              />
            </Field>
            <Field className="flex-1">
              <FieldLabel>{t("professionalLaundryForm.address.cityLabel")}</FieldLabel>
              <Input
                placeholder="Paris"
                disabled
                {...register("city")}
              />
            </Field>
          </div>

          <Field>
            <FieldLabel>{t("professionalLaundryForm.address.streetLabel")}</FieldLabel>
            <Input
              placeholder="123 Rue de la République"
              disabled
              {...register("street")}
            />
          </Field>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{t("professionalLaundryForm.sections.socialLinks")}</h2>
            <span className="text-xs text-primary font-medium">{t("professionalLaundryForm.socialLinks.optional")}</span>
          </div>
          <p className="text-xs text-muted-foreground">{t("professionalLaundryForm.socialLinks.helper")}</p>

          {SOCIAL_FIELDS.map(({ key, icon: Icon, labelKey, placeholder, hosts }) => (
            <Field key={key}>
              <FieldLabel className="flex items-center gap-2">
                <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                {t(labelKey)}
              </FieldLabel>
              <Input
                type="url"
                inputMode="url"
                placeholder={placeholder}
                aria-invalid={!!errors.socialLinks?.[key]}
                {...register(`socialLinks.${key}` as const, {
                  validate: (value) => {
                    const raw = (value ?? "").trim();
                    if (!raw) return true;
                    if (!isValidHttpUrl(raw)) return t("professionalLaundryForm.socialLinks.invalidUrl");
                    if (!matchesAllowedHost(raw, hosts)) {
                      return t("professionalLaundryForm.socialLinks.wrongDomain", { network: t(labelKey) });
                    }
                    return true;
                  },
                })}
              />
              <FieldError>{errors.socialLinks?.[key]?.message}</FieldError>
            </Field>
          ))}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">{t("professionalLaundryForm.sections.machines")}</h2>

          {machineFields.length > 0 && (
            <div className="flex flex-col gap-2">
              {machineFields.map((m, i) => (
                <div key={m.id} className="flex flex-col gap-2">
                  <div className="flex items-center gap-3 rounded-xl border border-border p-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      {m.type === "washer" ? <WashingMachine className="size-5" /> : <Wind className="size-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">
                        {t(m.type === "washer" ? "api.equipment.washer_with_capacity" : "api.equipment.dryer_with_capacity", { capacity: m.capacity })}
                      </p>
                      <p className="text-xs text-muted-foreground">{m.price}€ • {m.duration} min</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startEditMachine(i)}
                      className="text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                      aria-label="Modifier la machine"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button type="button" onClick={() => removeMachine(i)} className="text-muted-foreground hover:text-destructive transition-colors cursor-pointer">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  {showMachineForm && editingMachineIndex === i && renderMachineForm()}
                </div>
              ))}
            </div>
          )}

          {showMachineForm && editingMachineIndex === null && renderMachineForm()}

          {!showMachineForm && (
            <button
              type="button"
              onClick={() => {
                setEditingMachineIndex(null);
                setNewMachine(EMPTY_MACHINE());
                setShowMachineForm(true);
                setMachineError("");
              }}
              className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary/40 py-3 text-sm font-medium text-primary hover:bg-primary/5 transition-colors cursor-pointer"
            >
              <Plus className="size-4" /> Ajouter une machine
            </button>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">{t("professionalLaundryForm.sections.services")}</h2>
          <div className="grid grid-cols-2 gap-2">
            {servicesLoading ? (
              <div className="col-span-2 flex items-center justify-center py-4">
                <Spinner className="size-5 text-primary" />
              </div>
            ) : (
              availableServices.map((name) => {
                const Icon = SERVICE_ICON_BY_NAME[name] ?? DEFAULT_SERVICE_ICON;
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
              })
            )}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">{t("professionalLaundryForm.sections.paymentMethods")}</h2>
          <div className="grid grid-cols-2 gap-2">
            {paymentMethodsLoading ? (
              <div className="col-span-2 flex items-center justify-center py-4">
                <Spinner className="size-5 text-primary" />
              </div>
            ) : (
              availablePaymentMethods.map((name) => {
                const Icon = PAYMENT_METHOD_ICON_BY_NAME[name] ?? DEFAULT_SERVICE_ICON;
                const active = selectedPaymentMethods.includes(name);
                const labelKey = PAYMENT_METHOD_LABEL_KEY_BY_NAME[name];
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => togglePaymentMethod(name)}
                    className={cn(
                      "flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition-colors cursor-pointer",
                      active ? "border-primary bg-primary/10 text-primary" : "border-border text-foreground"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="size-4" />
                      {labelKey ? t(labelKey) : name}
                    </span>
                    <span className={cn("flex size-5 items-center justify-center rounded border-2 transition-colors shrink-0", active ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                      {active && <span className="text-[10px] font-bold">✓</span>}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{t("professionalLaundryForm.sections.schedule")}</h2>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{t("professionalLaundryForm.schedule.open247")}</span>
              <Controller
                name="isOpenTwentyFourSeven"
                control={control}
                render={({ field }) => <Switch checked={field.value} onCheckedChange={(checked) => { setScheduleErrorIndexes([]); field.onChange(checked); }} />}
              />
            </div>
          </div>

          {!isOpen24_7 && (
            <div className="flex flex-col gap-2">
              {DAYS.map((day) => {
                const dayLabel = t(`professionalLaundryForm.schedule.days.${day.value}`);
                const daySlots = openingHourFields
                  .map((hours, index) => ({ hours, index }))
                  .filter(({ hours }) => hours.day === day.value);

                return (
                  <div key={day.value} className="rounded-xl border border-border p-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium">{dayLabel}</span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => addOpeningHourForDay(day.value)}
                      >
                        <Plus className="size-4" /> {t("professionalLaundryForm.schedule.addSlot")}
                      </Button>
                    </div>

                    {daySlots.length === 0 && (
                      <p className="text-xs text-muted-foreground">{t("professionalLaundryForm.schedule.closedDay")}</p>
                    )}

                    {daySlots.map(({ hours, index }) => (
                      <div key={hours.id} className="flex items-center gap-3">
                        <input type="hidden" {...register(`openingHours.${index}.day` as const)} />
                        <Input
                          type="time"
                          className={cn("flex-1 text-sm", scheduleErrorIndexes.includes(index) && "border-destructive focus-visible:ring-destructive/40")}
                          {...register(`openingHours.${index}.startTime` as const, {
                            onChange: () => setScheduleErrorIndexes((previous) => previous.filter((item) => item !== index)),
                          })}
                        />
                        <span className="text-muted-foreground">-</span>
                        <Input
                          type="time"
                          className={cn("flex-1 text-sm", scheduleErrorIndexes.includes(index) && "border-destructive focus-visible:ring-destructive/40")}
                          {...register(`openingHours.${index}.endTime` as const, {
                            onChange: () => setScheduleErrorIndexes((previous) => previous.filter((item) => item !== index)),
                          })}
                        />
                        <button
                          type="button"
                          className="text-muted-foreground hover:text-destructive transition-colors"
                          onClick={() => removeOpeningHourForDay(index)}
                          aria-label={t("professionalLaundryForm.schedule.removeSlot")}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">{t("professionalLaundryForm.sections.photos")}</h2>
          <div className="grid grid-cols-3 gap-2">
            {existingPhotos.map((photo) => (
              <div key={photo.id} className="relative aspect-square rounded-xl overflow-hidden bg-muted">
                <img src={photo.url} alt={photo.name} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeExistingPhoto(photo.id)}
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
          <p className="text-xs text-muted-foreground">{t("professionalLaundryForm.photos.acceptedFormats")}</p>
          {photoError && <p className="text-xs text-destructive">{photoError}</p>}
          <input
            ref={photoInputRef}
            type="file"
            accept="image/jpeg,image/png"
            multiple
            className="hidden"
            onChange={handlePhotoAdd}
          />
        </section>

        {submitError && <p ref={submitErrorRef} className="text-sm text-destructive">{submitError}</p>}

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {submitLabel}
        </Button>
      </form>
    </>
  );
}
