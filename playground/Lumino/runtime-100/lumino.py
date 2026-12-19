import sys


class Programmes:

    def __init__(self):
        self.variables = {}

    # ============================================================
    # MAINCODE
    # ============================================================

    def cprint(self, *elements):
        for element in elements:
            element = str(element)

            # Continuer sur la ligne actuelle
            if element.startswith("{in ol}:"):
                texte = element[len("{in ol}:"):]

                if texte != "{void}":
                    print(texte, end="")

            # Nouvelle ligne
            elif element.startswith("{in nl}:"):
                texte = element[len("{in nl}:"):]

                print()

                if texte != "{void}":
                    print(texte, end="")

            else:
                print(element, end="")

    def cscann(self, *noms):
        valeurs = input().split()

        for i, nom in enumerate(noms):
            if i < len(valeurs):
                self.variables[nom] = self.convertir(valeurs[i])

    def var(self, nom, valeur):
        self.variables[nom] = valeur

    def self_var(self, nom):
        return self.variables[nom]

    def self_cal(self, nom, valeur):
        self.variables[nom] += valeur
        return self.variables[nom]

    def list_put(self, liste, valeur):
        liste.append(valeur)
        return liste

    # ============================================================
    # CONVERSION DES VALEURS
    # ============================================================

    def convertir(self, valeur):
        valeur = valeur.strip()

        # Booléens
        if valeur == "TRUE":
            return True

        if valeur == "FALSE":
            return False

        # NULL
        if valeur == "NULL":
            return None

        # Liste vide
        if valeur == "[]":
            return []

        # String
        if (
            len(valeur) >= 2
            and valeur.startswith('"')
            and valeur.endswith('"')
        ):
            return valeur[1:-1]

        # Integer
        try:
            return int(valeur)

        except ValueError:
            pass

        # Float
        try:
            return float(valeur)

        except ValueError:
            pass

        # Variable existante
        if valeur in self.variables:
            return self.variables[valeur]

        # Sinon on garde la valeur telle quelle
        return valeur

    # ============================================================
    # TROUVER LES PARENTHÈSES PRINCIPALES
    # ============================================================

    def parenthese(self, texte):
        profondeur = 0
        debut = None
        resultats = []

        guillemets = False

        for i, c in enumerate(texte):

            if c == '"':
                guillemets = not guillemets

            if guillemets:
                continue

            if c == "(":

                if profondeur == 0:
                    debut = i + 1

                profondeur += 1

            elif c == ")":

                profondeur -= 1

                if profondeur == 0 and debut is not None:
                    resultats.append(
                        texte[debut:i]
                    )

        return resultats

    # ============================================================
    # SÉPARER DES ARGUMENTS
    #
    # exemple :
    #
    # a, 10, "bonjour", fonction(1,2)
    #
    # devient :
    #
    # [
    #     "a",
    #     "10",
    #     '"bonjour"',
    #     "fonction(1,2)"
    # ]
    # ============================================================

    def separer(self, texte, separateur=","):
        resultat = []

        courant = ""

        parentheses = 0
        crochets = 0

        guillemets = False

        for c in texte:

            if c == '"':
                guillemets = not guillemets

            if not guillemets:

                if c == "(":
                    parentheses += 1

                elif c == ")":
                    parentheses -= 1

                elif c == "[":
                    crochets += 1

                elif c == "]":
                    crochets -= 1

            if (
                c == separateur
                and parentheses == 0
                and crochets == 0
                and not guillemets
            ):

                resultat.append(
                    courant.strip()
                )

                courant = ""

            else:
                courant += c

        if courant.strip():

            resultat.append(
                courant.strip()
            )

        return resultat

    # ============================================================
    # VALEUR D'UNE EXPRESSION
    # ============================================================

    def valeur(self, expression):
        expression = expression.strip()

        # mc.self_var(a)
        if expression.startswith("mc.self_var("):

            contenu = self.parenthese(expression)

            if contenu:
                nom = contenu[0].strip()

                return self.self_var(nom)

        # Variable existante
        if expression in self.variables:
            return self.variables[expression]

        # Valeur normale
        return self.convertir(expression)

    # ============================================================
    # CONDITIONS
    #
    # <
    # >
    # <=
    # >=
    # ==
    # !=
    # ============================================================

    def condition(self, expression):
        expression = expression.strip()

        # Les opérateurs longs doivent être testés AVANT
        # les opérateurs courts.

        operateurs = [
            "<=",
            ">=",
            "==",
            "!=",
            "<",
            ">"
        ]

        for operateur in operateurs:

            if operateur in expression:

                gauche, droite = expression.split(
                    operateur,
                    1
                )

                gauche = self.valeur(gauche)
                droite = self.valeur(droite)

                if operateur == "<=":
                    return gauche <= droite

                elif operateur == ">=":
                    return gauche >= droite

                elif operateur == "==":
                    return gauche == droite

                elif operateur == "!=":
                    return gauche != droite

                elif operateur == "<":
                    return gauche < droite

                elif operateur == ">":
                    return gauche > droite

        return bool(
            self.valeur(expression)
        )

    # ============================================================
    # TROUVER UN BLOC { }
    # ============================================================

    def bloc(self, code, debut):
        resultat = []

        profondeur = 1

        i = debut

        while i < len(code):

            ligne = code[i].strip()

            profondeur += ligne.count("{")
            profondeur -= ligne.count("}")

            if profondeur == 0:

                return (
                    resultat,
                    i
                )

            resultat.append(
                code[i]
            )

            i += 1

        raise SyntaxError(
            "LuminoError: bloc { } non fermé"
        )

    # ============================================================
    # SÉPARER LE FOR
    #
    # for(
    #     i:(int)=0
    #     |
    #     i<10
    #     |
    #     mc.self_cal(i,+1)
    # )
    #
    # ============================================================

    def separer_for(self, texte):
        resultat = []

        courant = ""

        profondeur = 0
        guillemets = False

        for c in texte:

            if c == '"':
                guillemets = not guillemets

            if not guillemets:

                if c in "([":
                    profondeur += 1

                elif c in ")]":
                    profondeur -= 1

            if (
                c == "|"
                and profondeur == 0
                and not guillemets
            ):

                resultat.append(
                    courant.strip()
                )

                courant = ""

            else:
                courant += c

        resultat.append(
            courant.strip()
        )

        return resultat

    # ============================================================
    # EXÉCUTER UNE INSTRUCTION
    # ============================================================

    def executer_ligne(self, ligne):
        ligne = ligne.strip()

        # Ligne vide
        if not ligne:
            return None

        # --------------------------------------------------------
        # COMMENTAIRE
        #
        # ^ commentaire ^
        # --------------------------------------------------------

        if (
            ligne.startswith("^")
            and ligne.endswith("^")
        ):
            return None

        # --------------------------------------------------------
        # IMPORT
        #
        # addm //maincode// as //mc//
        # --------------------------------------------------------

        if ligne.startswith("addm "):
            return None

        # --------------------------------------------------------
        # VARIABLE
        #
        # a:(int)=10
        #
        # name:(string)="Julien"
        #
        # liste:(list)=[]
        # --------------------------------------------------------

        if (
            ":(" in ligne
            and ")=" in ligne
        ):

            nom = ligne.split(
                ":(",
                1
            )[0].strip()

            valeur = ligne.split(
                ")=",
                1
            )[1].strip()

            valeur = self.valeur(
                valeur
            )

            self.var(
                nom,
                valeur
            )

            return None

        # --------------------------------------------------------
        # mc.cprint(...)
        # --------------------------------------------------------

        if ligne.startswith("mc.cprint("):

            parentheses = self.parenthese(
                ligne
            )

            if not parentheses:
                raise SyntaxError(
                    "LuminoError: mc.cprint() incorrect"
                )

            contenu = parentheses[0]

            arguments = self.separer(
                contenu
            )

            valeurs = []

            for argument in arguments:

                valeurs.append(
                    self.valeur(argument)
                )

            self.cprint(
                *valeurs
            )

            return None

        # --------------------------------------------------------
        # mc.cscann(...)
        # --------------------------------------------------------

        if ligne.startswith("mc.cscann("):

            parentheses = self.parenthese(
                ligne
            )

            if not parentheses:
                raise SyntaxError(
                    "LuminoError: mc.cscann() incorrect"
                )

            contenu = parentheses[0]

            noms = self.separer(
                contenu
            )

            self.cscann(
                *noms
            )

            return None

        # --------------------------------------------------------
        # mc.self_cal(i,+1)
        # --------------------------------------------------------

        if ligne.startswith("mc.self_cal("):

            parentheses = self.parenthese(
                ligne
            )

            if not parentheses:
                raise SyntaxError(
                    "LuminoError: mc.self_cal() incorrect"
                )

            contenu = parentheses[0]

            arguments = self.separer(
                contenu
            )

            if len(arguments) != 2:
                raise SyntaxError(
                    "LuminoError: mc.self_cal attend 2 paramètres"
                )

            nom = arguments[0]

            valeur = self.valeur(
                arguments[1]
            )

            self.self_cal(
                nom,
                valeur
            )

            return None

        # --------------------------------------------------------
        # break
        # --------------------------------------------------------

        if (
            ligne == "break"
            or ligne.startswith("break(")
        ):

            return "BREAK"

        return None

    # ============================================================
    # EXÉCUTER UN PROGRAMME
    # ============================================================

    def executer(self, code):
        i = 0

        while i < len(code):

            ligne = code[i].strip()

            # Ligne vide
            if not ligne:

                i += 1
                continue

            # ====================================================
            # MC.INIT
            # ====================================================

            if ligne.startswith("mc.init("):

                contenu, fin = self.bloc(
                    code,
                    i + 1
                )

                resultat = self.executer(
                    contenu
                )

                if resultat == "BREAK":
                    return "BREAK"

                i = fin + 1
                continue

            # ====================================================
            # FOR
            #
            # for(i:(int)=0|i<10|mc.self_cal(i,+1)):{
            #
            # }
            # ====================================================

            if ligne.startswith("for("):

                parentheses = self.parenthese(
                    ligne
                )

                if not parentheses:
                    raise SyntaxError(
                        "LuminoError: for incorrect"
                    )

                entete = parentheses[0]

                parties = self.separer_for(
                    entete
                )

                if len(parties) != 3:

                    raise SyntaxError(
                        "LuminoError: for doit avoir "
                        "initialisation | condition | modification"
                    )

                initialisation = parties[0]
                condition = parties[1]
                modification = parties[2]

                # i:(int)=0
                self.executer_ligne(
                    initialisation
                )

                contenu, fin = self.bloc(
                    code,
                    i + 1
                )

                while self.condition(
                    condition
                ):

                    resultat = self.executer(
                        contenu
                    )

                    if resultat == "BREAK":
                        break

                    # mc.self_cal(i,+1)
                    self.executer_ligne(
                        modification
                    )

                i = fin + 1
                continue

            # ====================================================
            # WHILE
            #
            # while(ct=a<10):{
            #
            # }
            #
            # ou
            #
            # while(a<10):{
            #
            # }
            # ====================================================

            if ligne.startswith("while("):

                parentheses = self.parenthese(
                    ligne
                )

                if not parentheses:
                    raise SyntaxError(
                        "LuminoError: while incorrect"
                    )

                condition = parentheses[0]

                # Ancienne/actuelle forme :
                #
                # while(ct=...)
                #
                if condition.startswith("ct="):

                    condition = condition[3:]

                contenu, fin = self.bloc(
                    code,
                    i + 1
                )

                while self.condition(
                    condition
                ):

                    resultat = self.executer(
                        contenu
                    )

                    if resultat == "BREAK":
                        break

                i = fin + 1
                continue

            # ====================================================
            # IF
            #
            # if(a>=10):{
            #
            # }
            # ====================================================

            if ligne.startswith("if("):

                parentheses = self.parenthese(
                    ligne
                )

                if not parentheses:

                    raise SyntaxError(
                        "LuminoError: if incorrect"
                    )

                condition = parentheses[0]

                contenu, fin = self.bloc(
                    code,
                    i + 1
                )

                if self.condition(
                    condition
                ):

                    resultat = self.executer(
                        contenu
                    )

                    if resultat == "BREAK":
                        return "BREAK"

                i = fin + 1
                continue

            # ====================================================
            # INSTRUCTION NORMALE
            # ====================================================

            resultat = self.executer_ligne(
                ligne
            )

            if resultat == "BREAK":
                return "BREAK"

            i += 1

        return None


# ================================================================
# LANCEMENT DE LUMINO
# ================================================================

lumino = Programmes()


print("Lumino Runtime")
print("-" * 30)


# ================================================================
# RÉCUPÉRER LE FICHIER .LUM
# ================================================================

# Si on fait :
#
# lumino.exe programme.lum
#
# on utilise directement programme.lum

if len(sys.argv) >= 2:

    filepath = sys.argv[1]


# Sinon le runtime demande le chemin :
#
# Lumino filepath:
#
else:

    filepath = input(
        "Lumino filepath: "
    )


# Enlever les espaces inutiles
filepath = filepath.strip()


# Permet de coller :
#
# "C:\Users\yangh\Desktop\LUMINO\test.lum"
#
# avec les guillemets

filepath = filepath.strip('"')


# ================================================================
# VÉRIFIER L'EXTENSION
# ================================================================

if not filepath.lower().endswith(".lum"):

    print(
        "LuminoError: le fichier doit avoir l'extension .lum"
    )

    input(
        "\nPress Enter to exit..."
    )

    sys.exit(1)


# ================================================================
# OUVRIR LE FICHIER
# ================================================================

try:

    with open(
        filepath,
        "r",
        encoding="utf-8"
    ) as fichier:

        # splitlines() transforme :
        #
        # ligne1
        # ligne2
        # ligne3
        #
        # en :
        #
        # ["ligne1", "ligne2", "ligne3"]

        code = fichier.read().splitlines()


except FileNotFoundError:

    print(
        f"LuminoError: fichier introuvable :\n{filepath}"
    )

    input(
        "\nPress Enter to exit..."
    )

    sys.exit(1)


except PermissionError:

    print(
        f"LuminoError: accès refusé :\n{filepath}"
    )

    input(
        "\nPress Enter to exit..."
    )

    sys.exit(1)


except UnicodeDecodeError:

    print(
        "LuminoError: le fichier n'est pas encodé en UTF-8"
    )

    input(
        "\nPress Enter to exit..."
    )

    sys.exit(1)


# ================================================================
# EXÉCUTER LE FICHIER
# ================================================================

try:

    lumino.executer(
        code
    )


except Exception as erreur:

    print(
        "\nLumino Runtime Error:"
    )

    print(
        erreur
    )


# ================================================================
# FIN
# ================================================================

print()

input(
    "\nPress Enter to exit..."
)