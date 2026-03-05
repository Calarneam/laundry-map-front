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
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { Bold, Italic, Sliders, Wifi, ParkingCircle, Shirt, Bath, Accessibility, ShieldCheck } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { MapPin } from "@/components/ui/map-pin";
import { SearchInput } from "@/components/ui/search-input";
import { FeatureCard } from "@/components/ui/feature-card";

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
    return (
        <TooltipProvider>
            <Toaster />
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
                <Section title="Skeleton">
                    <div className="flex flex-col gap-2">
                        <Skeleton className="h-4 w-64" />
                        <Skeleton className="h-4 w-48" />
                        <Skeleton className="h-10 w-64 rounded-lg" />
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

                {/* TOAST / SONNER */}
                <Section title="Toast (Sonner)">
                    <Button variant="outline" onClick={() => toast("Commentaire enregistré !")}>Toast info</Button>
                    <Button variant="outline" onClick={() => toast.success("Laverie ajoutée aux favoris.")}>Toast succès</Button>
                    <Button variant="outline" onClick={() => toast.error("Une erreur est survenue.")}>Toast erreur</Button>
                    <Button variant="outline" onClick={() => toast.warning("Votre session expire bientôt.")}>Toast avertissement</Button>
                </Section>
            </main>
        </TooltipProvider>
    );
}

export default ComponentsLibrary;