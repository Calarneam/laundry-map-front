import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ButtonGoogle } from "@/components/ui/button-google";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { PasswordStrengthIndicator } from "@/components/ui/password-strength-indicator";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Field } from "@/components/ui/field";
import { InputGroup, InputGroupText } from "@/components/ui/input-group";
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "@/components/ui/navigation-menu";

import { Bold, Italic, Sliders, Wifi, ParkingCircle, Shirt, Bath, Accessibility, ShieldCheck, Plus, ChevronRight, Bell, CreditCard, User, Mail, Lock, Globe, Moon } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { MapPin } from "@/components/ui/map-pin";
import { SearchInput } from "@/components/ui/search-input";
import { FeatureCard } from "@/components/ui/feature-card";
import { RatingSummary } from "@/components/ui/rating-summary";
import { RatingOverview } from "@/components/ui/rating-overview";
import { OpeningHours } from "@/components/ui/opening-hours";
import { LiveBadge } from "@/components/ui/live-badge";
import { MachineBadge } from "@/components/ui/machine-badge";
import { ServiceList } from "@/components/ui/service-list";
import { PriceList } from "@/components/ui/price-list";
import { ReviewModal } from "@/components/ui/review-modal";
import { ReviewCard } from "@/components/ui/review-card";
import { LaundryCard } from "@/components/ui/laundry-card";
import { AvatarUpload } from "@/components/ui/avatar-upload";
import { ProfileInfoBlock } from "@/components/ui/profile-info-block";
import { EditInlineField } from "@/components/ui/edit-inline-field";
import { PreferenceRow } from "@/components/ui/preference-row";
import { AppearanceToggle, type AppearanceMode } from "@/components/ui/appearance-toggle";
import { ButtonLogout } from "@/components/ui/button-logout";
import { ButtonDangerDelete } from "@/components/ui/button-danger-delete";
import { ReportTagSelector } from "@/components/ui/report-tag-selector";
import { ModalConfirmDelete } from "@/components/ui/modal-confirm-delete";
import { ModalReportReview } from "@/components/ui/modal-report-review";
import { BannerWarning } from "@/components/ui/banner-warning";
import { ModalDirections } from "@/components/ui/modal-directions";
import { BottomNavBar, type NavTab } from "@/components/ui/bottom-nav-bar";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { BackButton } from "@/components/ui/back-button";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { FormError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Heart, Search } from "lucide-react";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="mb-12">
            <h2 className="text-xl font-semibold mb-4 text-foreground border-b pb-2">{title}</h2>
            <div className="flex flex-wrap gap-4 items-center">{children}</div>
        </section>
    );
}

function ComponentsLibrary() {
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [favorite, setFavorite] = useState(true);
    const [profileName, setProfileName] = useState("Alex Johnson");
    const [profileEmail, setProfileEmail] = useState("alex.johnson@example.com");
    const [appearance, setAppearance] = useState<AppearanceMode>("system");
    const [showDeleteComment, setShowDeleteComment] = useState(false);
    const [showDeleteAccount, setShowDeleteAccount] = useState(false);
    const [showReport, setShowReport] = useState(false);
    const [showBanner, setShowBanner] = useState(true);
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [showDirections, setShowDirections] = useState(false);
    const [activeTab, setActiveTab] = useState<NavTab>("profile");
    return (
        <TooltipProvider>
            <a href="#main-content" className="skip-to-main">Aller au contenu principal</a>
            <main id="main-content" className="container mx-auto p-8">
                <h1 className="text-3xl font-bold mb-2">Components Library</h1>
                <p className="text-muted-foreground mb-10">Showcase de tous les composants UI disponibles.</p>

                {/* BUTTONS */}
                <Section title="Button">
                    <Button variant="default">Default</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="destructive">Destructive</Button>
                    <Button variant="link">Link</Button>
                    <Button size="sm">Small</Button>
                    <Button size="lg">Large</Button>
                    <Button disabled>Disabled</Button>
                    <div className="flex items-center gap-2 mt-2">
                        <Button icon={<Plus className="size-4" />}>Ajouter</Button>
                        <Button icon={<Bell className="size-4" />} variant="outline">Notifications</Button>
                        <Button icon={<ChevronRight className="size-4" />} iconPosition="end">Suivant</Button>
                        <Button icon={<Plus className="size-4" />} size="icon" aria-label="Ajouter" />
                    </div>
                </Section>

                {/* BUTTON GOOGLE */}
                <Section title="ButtonGoogle">
                    <ButtonGoogle />
                </Section>

                <Section title="SearchInput">
                    <SearchInput placeholder="Rechercher..." className="w-64" />
                </Section>

                <Section title="IconButton">
                    <IconButton aria-label="Filtres" icon={<Sliders className="size-5" />} rotate={90} />
                </Section>

                <Section title="MapPin">
                    <MapPin label="Laverie A" />
                    <MapPin size="sm" label="Laverie B" />
                    <MapPin size="lg" label="Laverie C" className="ml-2" />
                </Section>

                <Section title="FeatureCard">
                    <div className="grid w-full max-w-md grid-cols-2 gap-3">
                        <FeatureCard icon={<Wifi className="size-5" />} label="Wi-Fi" />
                        <FeatureCard icon={<ParkingCircle className="size-5" />} label="Parking" />
                        <FeatureCard icon={<Shirt className="size-5" />} label="Lessive" />
                        <FeatureCard icon={<Bath className="size-5" />} label="WC" />
                        <FeatureCard icon={<Accessibility className="size-5" />} label="Accès PMR" />
                        <FeatureCard icon={<ShieldCheck className="size-5" />} label="Sécurité" />
                    </div>
                </Section>

                {/* INPUT / AUTH */}
                <Section title="Input &amp; PasswordInput">
                    <div className="w-full max-w-sm flex flex-col gap-5">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="prenom" className="font-semibold">Prénom</Label>
                                <Input id="prenom" placeholder="John" />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="nom" className="font-semibold">Nom</Label>
                                <Input id="nom" placeholder="Doe" />
                            </div>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="email" className="font-semibold">Email</Label>
                            <Input id="email" type="email" placeholder="name@example.com" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="pwd" className="font-semibold">Mot de passe</Label>
                            <PasswordInput
                                id="pwd"
                                placeholder="Créez votre mot de passe"
                                value={password}
                                onChange={(e) => setPassword((e.target as HTMLInputElement).value)}
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="pwd-confirm" className="font-semibold">Confirmez le mot de passe</Label>
                            <PasswordInput
                                id="pwd-confirm"
                                placeholder="Confirmez votre mot de passe"
                                value={confirm}
                                onChange={(e) => setConfirm((e.target as HTMLInputElement).value)}
                            />
                        </div>
                        <PasswordStrengthIndicator value={password} />
                    </div>
                </Section>

                {/* FIELD */}
                <Section title="Field">
                    <Field>
                        <Label htmlFor="field-input">Champ avec label</Label>
                        <Input id="field-input" placeholder="Saisir une valeur" className="w-64" />
                    </Field>
                </Section>

                {/* INPUT GROUP */}
                <Section title="InputGroup">
                    <InputGroup className="w-64">
                        <InputGroupText>@</InputGroupText>
                        <Input placeholder="Pseudo" />
                    </InputGroup>
                    <InputGroup className="w-64">
                        <Input placeholder="Montant" />
                        <InputGroupText>€</InputGroupText>
                    </InputGroup>
                </Section>

                {/* TEXTAREA */}
                <Section title="Textarea">
                    <Textarea placeholder="Écrivez votre avis..." className="w-80" />
                </Section>

                {/* CHECKBOX */}
                <Section title="Checkbox">
                    <div className="flex items-center gap-2">
                        <Checkbox id="cb1" />
                        <Label htmlFor="cb1">Accepter les CGU</Label>
                    </div>
                    <div className="flex items-center gap-2">
                        <Checkbox id="cb2" defaultChecked />
                        <Label htmlFor="cb2">Coché par défaut</Label>
                    </div>
                    <div className="flex items-center gap-2">
                        <Checkbox id="cb3" disabled />
                        <Label htmlFor="cb3">Désactivé</Label>
                    </div>
                </Section>

                {/* SWITCH */}
                <Section title="Switch">
                    <div className="flex items-center gap-2">
                        <Switch id="sw1" />
                        <Label htmlFor="sw1">Mode sombre</Label>
                    </div>
                    <div className="flex items-center gap-2">
                        <Switch id="sw2" defaultChecked />
                        <Label htmlFor="sw2">Notifications</Label>
                    </div>
                </Section>

                {/* TOGGLE */}
                <Section title="Toggle">
                    <Toggle aria-label="Gras"><Bold className="size-4" /></Toggle>
                    <Toggle aria-label="Italique" variant="outline"><Italic className="size-4" /></Toggle>
                    <Toggle aria-label="Actif" defaultPressed>Actif</Toggle>
                </Section>

                {/* SLIDER */}
                <Section title="Slider">
                    <Slider defaultValue={[40]} max={100} step={1} className="w-64" />
                </Section>

                {/* BADGE */}
                <Section title="Badge">
                    <Badge>Default</Badge>
                    <Badge variant="secondary">Secondary</Badge>
                    <Badge variant="outline">Outline</Badge>
                    <Badge variant="destructive">Destructive</Badge>
                </Section>

                {/* AVATAR */}
                <Section title="Avatar">
                    <Avatar>
                        <AvatarImage src="https://github.com/shadcn.png" alt="shadcn" />
                        <AvatarFallback>CN</AvatarFallback>
                    </Avatar>
                    <Avatar>
                        <AvatarFallback>JD</AvatarFallback>
                    </Avatar>
                </Section>

                {/* PROGRESS */}
                <Section title="Progress">
                    <Progress value={33} className="w-64" />
                    <Progress value={66} className="w-64" />
                    <Progress value={100} className="w-64" />
                </Section>

                {/* SKELETON */}
                <Section title="Skeleton (shimmer)">
                    <div className="flex flex-col gap-2">
                        <Skeleton className="h-4 w-64" />
                        <Skeleton className="h-4 w-48" />
                        <Skeleton className="h-10 w-64 rounded-lg" />
                    </div>
                    <div className="flex items-center gap-3">
                        <Skeleton className="size-12 rounded-full" />
                        <div className="flex flex-col gap-2">
                            <Skeleton className="h-3.5 w-40" />
                            <Skeleton className="h-3 w-24" />
                        </div>
                    </div>
                </Section>

                {/* SEPARATOR */}
                <Section title="Separator">
                    <div className="w-64 flex flex-col gap-2">
                        <span>Au-dessus</span>
                        <Separator />
                        <span>En dessous</span>
                    </div>
                    <div className="flex h-8 items-center gap-2">
                        <span>Gauche</span>
                        <Separator orientation="vertical" />
                        <span>Droite</span>
                    </div>
                </Section>

                {/* SELECT */}
                <Section title="Select">
                    <Select>
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder="Choisir..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="matin">Matin</SelectItem>
                            <SelectItem value="aprem">Après-midi</SelectItem>
                            <SelectItem value="soir">Soir</SelectItem>
                        </SelectContent>
                    </Select>
                </Section>

                {/* DROPDOWN MENU */}
                <Section title="DropdownMenu">
                    <DropdownMenu>
                        <DropdownMenuTrigger>
                            Ouvrir le menu
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuLabel>Mon compte</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>Profil</DropdownMenuItem>
                            <DropdownMenuItem>Paramètres</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">Déconnexion</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </Section>

                {/* TABS */}
                <Section title="Tabs">
                    <Tabs defaultValue="tab1" className="w-96">
                        <TabsList>
                            <TabsTrigger value="tab1">Compte</TabsTrigger>
                            <TabsTrigger value="tab2">Sécurité</TabsTrigger>
                            <TabsTrigger value="tab3">Préférences</TabsTrigger>
                        </TabsList>
                        <TabsContent value="tab1" className="p-4 border rounded-lg mt-2">Contenu du compte.</TabsContent>
                        <TabsContent value="tab2" className="p-4 border rounded-lg mt-2">Contenu sécurité.</TabsContent>
                        <TabsContent value="tab3" className="p-4 border rounded-lg mt-2">Contenu préférences.</TabsContent>
                    </Tabs>
                </Section>

                {/* SCROLL AREA */}
                <Section title="ScrollArea">
                    <ScrollArea className="h-32 w-64 border rounded-lg p-2">
                        {Array.from({ length: 20 }, (_, i) => (
                            <div key={i} className="py-1 text-sm">Laverie #{i + 1}</div>
                        ))}
                    </ScrollArea>
                </Section>

                {/* TOOLTIP */}
                <Section title="Tooltip">
                    <Tooltip>
                        <TooltipTrigger>
                            Survoler
                        </TooltipTrigger>
                        <TooltipContent>Ceci est une info-bulle</TooltipContent>
                    </Tooltip>
                </Section>

                {/* POPOVER */}
                <Section title="Popover">
                    <Popover>
                        <PopoverTrigger>
                            Ouvrir un popover
                        </PopoverTrigger>
                        <PopoverContent className="w-64">
                            <p className="text-sm">Contenu du popover. Informations complémentaires ici.</p>
                        </PopoverContent>
                    </Popover>
                </Section>

                {/* DIALOG */}
                <Section title="Dialog">
                    <Dialog>
                        <DialogTrigger>
                            Ouvrir une modale
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Titre de la modale</DialogTitle>
                                <DialogDescription>Description de la modale avec des informations utiles.</DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                                <Button variant="outline">Annuler</Button>
                                <Button>Confirmer</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </Section>

                {/* ALERT DIALOG */}
                <Section title="AlertDialog">
                    <AlertDialog>
                        <AlertDialogTrigger>
                            Supprimer le compte
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                                <AlertDialogDescription>Cette action est irréversible. Votre compte sera définitivement supprimé.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Annuler</AlertDialogCancel>
                                <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/80">Supprimer</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </Section>

                {/* SHEET */}
                <Section title="Sheet (panneau latéral)">
                    <Sheet>
                        <SheetTrigger>
                            Ouvrir les filtres
                        </SheetTrigger>
                        <SheetContent>
                            <SheetHeader>
                                <SheetTitle>Filtres</SheetTitle>
                                <SheetDescription>Affinez vos résultats.</SheetDescription>
                            </SheetHeader>
                            <div className="mt-4 flex flex-col gap-3">
                                <div className="flex items-center gap-2"><Switch id="wifi" /><Label htmlFor="wifi">Wi-Fi</Label></div>
                                <div className="flex items-center gap-2"><Switch id="parking" /><Label htmlFor="parking">Parking</Label></div>
                                <div className="flex items-center gap-2"><Switch id="pmr" /><Label htmlFor="pmr">Accès PMR</Label></div>
                            </div>
                            <Button className="mt-6 w-full">Appliquer les filtres</Button>
                        </SheetContent>
                    </Sheet>
                </Section>

                {/* TABLE */}
                <Section title="Table">
                    <Table className="w-full max-w-lg">
                        <TableCaption>Horaires de la laverie</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Jour</TableHead>
                                <TableHead>Ouverture</TableHead>
                                <TableHead>Fermeture</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[["Lundi", "08:00", "20:00"], ["Mardi", "08:00", "20:00"], ["Mercredi", "08:00", "20:00"], ["Jeudi", "08:00", "20:00"], ["Vendredi", "08:00", "20:00"], ["Samedi", "09:00", "18:00"], ["Dimanche", "Fermé", "—"]].map(([jour, ouv, ferm]) => (
                                <TableRow key={jour}>
                                    <TableCell className="font-medium">{jour}</TableCell>
                                    <TableCell>{ouv}</TableCell>
                                    <TableCell>{ferm}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Section>

                {/* NAVIGATION MENU */}
                <Section title="NavigationMenu">
                    <NavigationMenu>
                        <NavigationMenuList>
                            <NavigationMenuItem>
                                <NavigationMenuTrigger>Explorer</NavigationMenuTrigger>
                                <NavigationMenuContent className="p-4 w-48">
                                    <NavigationMenuLink className="block py-1 text-sm hover:underline" href="#">Carte</NavigationMenuLink>
                                    <NavigationMenuLink className="block py-1 text-sm hover:underline" href="#">Liste</NavigationMenuLink>
                                </NavigationMenuContent>
                            </NavigationMenuItem>
                            <NavigationMenuItem>
                                <NavigationMenuLink className="px-4 py-2 text-sm" href="#">Favoris</NavigationMenuLink>
                            </NavigationMenuItem>
                            <NavigationMenuItem>
                                <NavigationMenuLink className="px-4 py-2 text-sm" href="#">Profil</NavigationMenuLink>
                            </NavigationMenuItem>
                        </NavigationMenuList>
                    </NavigationMenu>
                </Section>


                <Section title="OpeningHours">
                    <OpeningHours
                        now={new Date(2026, 2, 4)}
                        schedule={{
                            1: { open: "08:00", close: "22:00" },
                            2: { open: "08:00", close: "22:00" },
                            3: { open: "08:00", close: "22:00" },
                            4: { open: "08:00", close: "22:00" },
                            5: { open: "08:00", close: "23:00" },
                            6: { open: "09:00", close: "23:00" },
                            0: { open: "09:00", close: "21:00" },
                        }}
                    />
                </Section>

                <Section title="LiveBadge">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <LiveBadge isLive label="Live" />
                        </div>
                        <div className="flex items-center gap-2">
                            <LiveBadge isLive={false} label="Hors ligne" />
                        </div>
                    </div>
                </Section>

                <Section title="Machines">
                    <div className="flex items-center gap-8">
                        <MachineBadge Icon={Bath} label="Machine" status="available" />
                        <MachineBadge Icon={Bath} label="Machine" status="available" />
                        <MachineBadge Icon={Bath} label="Séchoir" status="in-use" remainingMinutes={12} />
                        <MachineBadge Icon={Bath} label="Machine" status="in-use" remainingMinutes={24} />
                        <MachineBadge Icon={Bath} label="Machine" status="broken" />
                    </div>
                </Section>

                <Section title="ServiceList">
                    <ServiceList
                        title="Services"
                        items={[
                            { Icon: Wifi,        label: "Wi-Fi",            color: "primary" },
                            { Icon: Accessibility, label: "Accessible",     color: "green"   },
                            { Icon: ParkingCircle, label: "Parking",        color: "red"     },
                            { Icon: CreditCard,  label: "Paiement par carte", color: "amber" },
                        ]}
                    />
                </Section>

                <Section title="PriceList">
                    <PriceList
                        title="Tarifs"
                        items={[
                            { name: "Petit lavage",  description: "Machine (7kg)",           price: 3.5  },
                            { name: "Grand lavage",  description: "Machine (10kg)",          price: 5.0  },
                            { name: "Sèchage",       description: "Par tranche de 15 minutes", price: 1.0 },
                        ]}
                    />
                </Section>

                <Section title="RatingSummary">
                    <RatingSummary
                        rating={4.8}
                        totalReviews={120}
                        distribution={{
                            5: 90,
                            4: 20,
                            3: 5,
                            2: 2,
                            1: 3,
                        }}
                    />
                </Section>

                <Section title="RatingOverview">
                    <div className="w-80">
                        <RatingOverview
                            rating={4.8}
                            totalReviews={120}
                            distribution={{
                                5: 90,
                                4: 20,
                                3: 5,
                                2: 2,
                                1: 3,
                            }}
                            onWriteReview={() => setShowReviewModal(true)}
                        />
                    </div>
                </Section>

                <Section title="WriteReview">
                    <div className="w-80">
                        <Button onClick={() => setShowReviewModal(true)}>Ouvrir le formulaire d'avis</Button>
                        <ReviewModal
                            open={showReviewModal}
                            onOpenChange={(v) => setShowReviewModal(v)}
                            onSubmit={() => {}}
                        />
                    </div>
                </Section>

                <Section title="ReviewCard">
                    <div className="w-full flex flex-col gap-4 max-w-lg">
                        <ReviewCard
                            name="Marc Dupont"
                            initials="MD"
                            rating={4}
                            timeAgo="Il y a 1 semaine"
                            text={"Bon rapport qualité-prix, mais les machines étaient un peu bruyantes. Le personnel était sympa et l'emplacement est pratique."}
                            onReport={() => setShowReport(true)}
                            onDelete={() => setShowDeleteComment(true)}
                        />
                        <ReviewCard
                            name="John Doe"
                            initials="JD"
                            rating={5}
                            timeAgo="Il y a 2 jours"
                            text={"Les machines étaient propres, mais le lecteur de carte du séchoir n°4 ne fonctionnait pas très bien. Par contre, il y a une rampe d'accès pratique à l'entrée !"}
                            onReport={() => setShowReport(true)}
                            onDelete={() => setShowDeleteComment(true)}
                            responses={[
                                {
                                    author: "Réponse du propriétaire",
                                    timeAgo: "Il y a 2 semaines",
                                    text: "Bonjour Marc, nos tarifs incluent la lessive écologique et l'adoucissant injectés automatiquement, ce qui explique la différence. Merci de votre visite !",
                                },
                            ]}
                            onReportResponse={() => setShowReport(true)}
                            onDeleteResponse={() => setShowDeleteComment(true)}
                        />
                    </div>
                </Section>

                <Section title="LaundryCard">
                    <div className="w-full max-w-sm flex flex-col gap-4">
                        <LaundryCard
                            name="Sparkle Spin Laundromat"
                            imageSrc="https://images.unsplash.com/photo-1604335399105-a0c585fd81a1?w=200&h=200&fit=crop"
                            machineCount={4}
                            dryerCount={2}
                            isLive
                            distance={0.5}
                            accessible
                            isFavorite={favorite}
                            onFavoriteToggle={() => setFavorite(f => !f)}
                        />
                        <LaundryCard
                            name="Laverie du Centre"
                            machineCount={2}
                            isLive={false}
                            distance={1.2}
                            accessible={false}
                            isFavorite={false}
                        />
                    </div>
                </Section>

                {/* PROFILE */}
                <Section title="AvatarUpload">
                    <AvatarUpload
                        name="Alex Johnson"
                        src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop"
                        onFileChange={(f) => console.log("New avatar:", f.name)}
                    />
                    <AvatarUpload name="Marie Dupont" size="sm" />
                    <AvatarUpload name="John Doe" size="lg" />
                </Section>

                <Section title="ProfileInfoBlock">
                    <div className="w-full max-w-sm">
                        <ProfileInfoBlock
                            title="Infos Personnelles"
                            items={[
                                { icon: <User className="size-4" />, label: "Nom et Prénom", value: profileName, editable: true, onEdit: () => {} },
                                { icon: <Mail className="size-4" />, label: "Email", value: profileEmail, editable: false },
                                { icon: <Lock className="size-4" />, label: "Mot de passe", value: "motdepasse", secret: true, editable: true, onEdit: () => {} },
                            ]}
                        />
                    </div>
                </Section>

                <Section title="EditInlineField">
                    <div className="w-full max-w-sm flex flex-col gap-4">
                        <EditInlineField label="Nom et Prénom" value={profileName} onSave={setProfileName} />
                        <EditInlineField label="Email" value={profileEmail} type="email" onSave={setProfileEmail} />
                    </div>
                </Section>

                <Section title="PreferenceRow">
                    <div className="w-full max-w-sm rounded-2xl bg-card shadow-sm divide-y divide-border overflow-hidden">
                        <PreferenceRow
                            icon={<Globe className="size-4" />}
                            iconBg="bg-primary/10"
                            iconColor="text-primary"
                            label="Langage"
                            value="Français (FR)"
                            onClick={() => {}}
                        />
                        <PreferenceRow
                            icon={<Moon className="size-4" />}
                            iconBg="bg-violet-100"
                            iconColor="text-violet-600"
                            label="Apparence"
                        >
                            <AppearanceToggle value={appearance} onChange={setAppearance} />
                        </PreferenceRow>
                    </div>
                </Section>

                <Section title="AppearanceToggle">
                    <AppearanceToggle value={appearance} onChange={setAppearance} />
                </Section>

                <Section title="ButtonLogout">
                    <div className="w-full max-w-sm">
                        <ButtonLogout />
                    </div>
                </Section>

                <Section title="ButtonDangerDelete">
                    <div className="w-full max-w-sm">
                        <ButtonDangerDelete
                            onClick={() => setShowDeleteAccount(true)}
                            description="Cette action est irréversible"
                        />
                    </div>
                </Section>

                <Section title="ReportTagSelector">
                    <ReportTagSelector
                        selected={selectedTags}
                        mode="multi"
                        onChange={setSelectedTags}
                    />
                </Section>

                <Section title="ModalConfirmDelete">
                    <div className="flex gap-3">
                        <Button variant="destructive" onClick={() => setShowDeleteComment(true)}>Supprimer commentaire</Button>
                        <Button variant="destructive" onClick={() => setShowDeleteAccount(true)}>Supprimer compte</Button>
                    </div>
                    <ModalConfirmDelete
                        open={showDeleteComment}
                        onOpenChange={setShowDeleteComment}
                        target="comment"
                        onConfirm={() => setShowDeleteComment(false)}
                    />
                    <ModalConfirmDelete
                        open={showDeleteAccount}
                        onOpenChange={setShowDeleteAccount}
                        target="account"
                        onConfirm={() => setShowDeleteAccount(false)}
                    />
                </Section>

                <Section title="ModalReportReview">
                    <Button variant="outline" onClick={() => setShowReport(true)}>Signaler un avis</Button>
                    <ModalReportReview
                        open={showReport}
                        onOpenChange={setShowReport}
                        onSubmit={() => {}}
                    />
                </Section>

                <Section title="BannerWarning">
                    <div className="w-full max-w-sm flex flex-col gap-3">
                        {showBanner && (
                            <BannerWarning
                                variant="warning"
                                title="Commentaire non publié"
                                description="Votre message contient des propos offensants ou inappropriés."
                                onClose={() => setShowBanner(false)}
                            />
                        )}
                        {!showBanner && (
                            <Button variant="outline" size="sm" onClick={() => setShowBanner(true)}>Réafficher le banner</Button>
                        )}
                        <BannerWarning variant="info" title="Mise à jour disponible" description="Une nouvelle version de l'application est disponible." />
                        <BannerWarning variant="success" title="Avis publié" description="Votre avis a bien été enregistré." />
                    </div>
                </Section>

                <Section title="BottomNavBar">
                    <div className="w-full max-w-sm rounded-2xl overflow-hidden border border-border shadow-sm">
                        <BottomNavBar active={activeTab} onTabChange={setActiveTab} />
                    </div>
                </Section>

                <Section title="TopAppBar">
                    <div className="w-full max-w-sm flex flex-col gap-3">
                        <div className="rounded-2xl overflow-hidden border border-border shadow-sm">
                            <TopAppBar title="Explorez" />
                        </div>
                        <div className="rounded-2xl overflow-hidden border border-border shadow-sm">
                            <TopAppBar title="Mes avis et commentaires" showBack onBack={() => {}} />
                        </div>
                        <div className="rounded-2xl overflow-hidden border border-border shadow-sm">
                            <TopAppBar title="Profil" showBack onBack={() => {}} trailing={<Button variant="ghost" size="icon-sm"><span className="text-xs font-semibold text-primary">Édit.</span></Button>} />
                        </div>
                    </div>
                </Section>

                <Section title="BackButton">
                    <BackButton onClick={() => {}} />
                </Section>

                {/* EMPTY STATE */}
                <Section title="EmptyState">
                    <div className="w-full max-w-md rounded-2xl border border-border bg-card">
                        <EmptyState
                            icon={<Heart className="size-6" />}
                            title="Aucun favori pour l'instant"
                            description="Les laveries que vous ajoutez à vos favoris apparaîtront ici."
                            action={<Button variant="default">Explorer la carte</Button>}
                        />
                    </div>
                    <div className="w-full max-w-md rounded-2xl border border-border bg-card">
                        <EmptyState
                            size="sm"
                            icon={<Search className="size-6" />}
                            title="Aucun résultat"
                            description="Essayez d'élargir votre recherche."
                        />
                    </div>
                </Section>

                {/* BREADCRUMB */}
                <Section title="Breadcrumb">
                    <Breadcrumb
                        items={[
                            { label: "Accueil", href: "/" },
                            { label: "Admin", href: "/admin" },
                            { label: "Professionnels" },
                        ]}
                    />
                </Section>

                {/* FORM ERROR */}
                <Section title="FormError">
                    <div className="w-full max-w-md">
                        <FormError>Identifiants incorrects. Veuillez réessayer.</FormError>
                    </div>
                </Section>

                {/* SPINNER */}
                <Section title="Spinner">
                    <Spinner />
                    <Spinner className="size-6" />
                    <Button disabled><Spinner className="size-4" /></Button>
                </Section>

                <Section title="ModalDirections">
                    <Button variant="outline" onClick={() => setShowDirections(true)}>Voir les itinéraires</Button>
                    <ModalDirections
                        open={showDirections}
                        onOpenChange={setShowDirections}
                        address="97 Rue des Bleuets"
                        city="Créteil 94000"
                    />
                </Section>
            </main>
        </TooltipProvider>
    );
}

export default ComponentsLibrary;