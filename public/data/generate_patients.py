import json, random, datetime, uuid

def random_date(start, end):
    delta = end - start
    return start + datetime.timedelta(days=random.randint(0, delta.days))

first_names = ["Amy","Ben","Cara","David","Elena","Frank","Grace","Henry","Isla","Jack",
               "Kara","Leo","Mia","Noah","Olivia","Paul","Quinn","Rosa","Sam","Tina",
               "Uma","Victor","Wendy","Xander","Yara","Zane","Aria","Bryce","Clara","Dylan",
               "Eli","Fiona","George","Holly","Ian","Julia","Kevin","Lily","Mason","Nora",
               "Owen","Piper","Riley","Sophie","Trent","Vera","Will","Zoe","Harper","Colin"]

last_names = ["Smith","Patel","Nguyen","Li","Wong","Brown","Jones","Singh","Garcia","Taylor"]

programs = ["HIR", "LTLD"]
wound_fall_opts = ["none", "wound", "fall", "both"]

today = datetime.date(2025,10,14)
start_date = today - datetime.timedelta(days=60)

patients = []
for i in range(1,51):
    admittedProgram = random.choice(programs)
    fimA = random.randint(35,65)
    fimD = fimA + random.randint(5,25)
    adm_date = random_date(start_date, today - datetime.timedelta(days=5))
    discharged = random.choice([True, False, False])  # ~66% active
    if discharged:
        dis_date = adm_date + datetime.timedelta(days=random.randint(10,40))
        if dis_date > today: dis_date = today
    else:
        dis_date = ""
        fimD = None
    p = {
        "id": f"p{i:03}",
        "mrn": f"{10000+i}",
        "firstName": random.choice(first_names),
        "lastName": random.choice(last_names),
        "admissionDate": str(adm_date),
        "room": f"A{100+i}",
        "admittedProgram": admittedProgram,
        "fimAdmission": fimA,
        "switchedProgramTo": random.choice(["", "HIR", "LTLD"]),
        "dischargeToGeneralSite": random.choice([True, False]),
        "fimDischarge": fimD,
        "dischargeDate": str(dis_date),
        "discharged": discharged,
        "comments": random.choice(["", "Good progress", "Requires support", "Stable"]),
        "woundFall": random.choice(wound_fall_opts),
        "hostProgramRec": "",
        "hostProgramSW": "",
        "whiteboard": random.choice(["", "PT daily", "OT eval", "Family meeting"]),
        "therapies": []
    }
    patients.append(p)

with open("patients.json", "w") as f:
    json.dump(patients, f, indent=2)

print("generated 50 fake patients")
