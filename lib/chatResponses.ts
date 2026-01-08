// Static responses for CEAT Maintenance Chatbot Prototype
// These simulate AI responses based on keyword matching

export interface ChatResponse {
  id: string;
  keywords: string[];
  title: string;
  response: string;
}

export const staticResponses: ChatResponse[] = [
  {
    id: "motor-failure",
    keywords: ["motor", "not starting", "won't start", "motor failure", "e-101", "e101", "motor stopped"],
    title: "Motor Start Failure",
    response: `## 🔍 Problem Identified: Motor Start Failure

I understand you're facing a motor starting issue. Let me help you troubleshoot this systematically.

### ⚠️ Safety First
- **CRITICAL**: Ensure Lock-Out/Tag-Out (LOTO) procedures are followed
- Wear appropriate PPE (safety glasses, insulated gloves)
- Verify the motor is de-energized before physical inspection
- Keep a safe distance from rotating equipment

### 🔧 Step-by-Step Debugging

**Step 1: Verify Power Supply**
- Check incoming voltage at motor terminals (expected: 380-415V for 3-phase)
- Use a multimeter to verify all three phases are present
- Look for voltage imbalance (should be <2%)

**Step 2: Inspect Control Circuit**
- Check the motor starter/contactor for visible damage
- Verify control circuit fuses are intact
- Test the start/stop pushbuttons for continuity

**Step 3: Check Overload Relay**
- Inspect the thermal overload relay for trip indication
- Reset if tripped (after identifying cause)
- Verify overload settings match motor FLA

**Step 4: Examine Motor Windings**
- Measure insulation resistance (should be >1MΩ)
- Check for phase-to-phase and phase-to-ground shorts
- Look for signs of overheating or burning smell

**Step 5: Mechanical Checks**
- Try to rotate the shaft manually (check for seized bearings)
- Listen for unusual sounds during manual rotation
- Check coupling alignment

### 💡 Root Cause Analysis
Common causes for motor start failure:
1. **Power supply issues** (60% of cases) - Blown fuses, tripped breakers
2. **Overload trip** (25% of cases) - Motor running hot, process overload
3. **Control circuit fault** (10% of cases) - Failed contactor, broken wires
4. **Motor winding failure** (5% of cases) - Requires motor replacement

### ✅ Recommended Fix
Based on typical scenarios:
1. Check and reset overload relay if tripped
2. Verify all fuses and breakers are in ON position
3. Clean contactor contacts if pitted
4. If motor windings damaged → Replace motor

### 📋 Tools & Parts Required
- Digital multimeter
- Megger (insulation tester)
- Replacement fuses (as per motor rating)
- Contactor cleaning spray
- Torque wrench for terminal connections

**Estimated Resolution Time**: 30-60 minutes

---
*If the issue persists after these steps, please provide additional details about any error codes or unusual observations.*`
  },
  {
    id: "overheating",
    keywords: ["hot", "overheat", "overheating", "temperature", "heating", "thermal", "burning", "smoke"],
    title: "Equipment Overheating",
    response: `## 🔍 Problem Identified: Equipment Overheating

Overheating can lead to serious equipment damage. Let's diagnose and resolve this issue safely.

### ⚠️ Safety First
- **CRITICAL**: If you see smoke or smell burning, activate emergency stop immediately
- Allow equipment to cool before inspection
- Wear heat-resistant gloves for thermal checks
- Do not touch surfaces directly - use infrared thermometer

### 🔧 Step-by-Step Debugging

**Step 1: Temperature Assessment**
- Use IR thermometer to measure surface temperatures
- Normal operating range: 40-65°C (motor casing)
- Critical threshold: >80°C requires immediate shutdown
- Document temperature readings at multiple points

**Step 2: Check Cooling System**
- Verify cooling fans are operational
- Clean air filters and ventilation grilles
- Check coolant levels (if liquid-cooled)
- Inspect heat exchangers for blockages

**Step 3: Load Analysis**
- Check if equipment is running above rated capacity
- Review current draw vs. nameplate rating
- Monitor cycle times and duty cycle

**Step 4: Ambient Conditions**
- Measure ambient temperature (should be <40°C)
- Check for heat sources nearby
- Verify adequate ventilation in the area

**Step 5: Lubrication Check**
- Inspect bearing grease condition
- Over-greasing can cause heating
- Under-lubrication causes friction heating

### 💡 Root Cause Analysis
Common overheating causes:
1. **Blocked ventilation** (35%) - Dust, debris accumulation
2. **Overloading** (25%) - Operating beyond rated capacity
3. **Bearing failure** (20%) - Worn bearings generate heat
4. **Electrical issues** (15%) - Loose connections cause hot spots
5. **Ambient conditions** (5%) - High environment temperature

### ✅ Recommended Fix
1. **Immediate**: Reduce load to 80% of capacity
2. **Short-term**: Clean all ventilation openings
3. **Check**: Tighten all electrical connections (thermal cycling loosens them)
4. **Preventive**: Schedule bearing inspection

### 📋 Tools & Parts Required
- Infrared thermometer (IR gun)
- Compressed air for cleaning
- Bearing grease (correct specification)
- Thermal imaging camera (if available)
- Replacement air filters

### 📊 Temperature Reference Chart
| Component | Normal | Warning | Critical |
|-----------|--------|---------|----------|
| Motor casing | <65°C | 65-80°C | >80°C |
| Bearings | <70°C | 70-85°C | >85°C |
| Control panel | <50°C | 50-60°C | >60°C |
| Cable connections | <60°C | 60-75°C | >75°C |

**Estimated Resolution Time**: 1-2 hours

---
*Monitor temperatures for 30 minutes after implementing fixes to ensure stability.*`
  },
  {
    id: "plc-error",
    keywords: ["plc", "error code", "fault", "fault code", "alarm", "e-", "err", "error", "controller", "program"],
    title: "PLC/Controller Error",
    response: `## 🔍 Problem Identified: PLC/Controller Error

PLC errors require systematic diagnosis. Let me guide you through the troubleshooting process.

### ⚠️ Safety First
- Never bypass safety interlocks without authorization
- Document all error codes before clearing
- Take photos of HMI screens showing errors
- Inform shift supervisor before making PLC changes

### 🔧 Step-by-Step Debugging

**Step 1: Document the Error**
- Note exact error code (e.g., E-XXX, ALM-XXX)
- Record timestamp when error occurred
- Check if error is intermittent or persistent
- Review last operations before error

**Step 2: Check System Status**
- Verify PLC power supply (24VDC, stable)
- Check communication status (Ethernet, Profibus)
- Look for flashing fault LEDs on CPU/modules
- Review IO module status indicators

**Step 3: Diagnose Input/Output**
- Check if field devices are sending correct signals
- Verify sensor connections and wiring
- Test actuator responses manually
- Look for loose terminal connections

**Step 4: Review Error History**
- Access fault history in HMI
- Look for patterns (time-based, process-based)
- Check if error coincides with specific operations

**Step 5: Communication Check**
- Verify network cables are secure
- Check for communication timeouts
- Ping connected devices (if Ethernet-based)
- Look for grounding issues

### 💡 Common PLC Error Codes Reference

| Error Type | Possible Cause | Quick Fix |
|------------|----------------|-----------|
| I/O Fault | Sensor failure | Check/replace sensor |
| Comm Error | Network issue | Check cables, restart |
| Watchdog | CPU overload | Check program scan time |
| Memory Error | Corrupt program | Reload program |
| Safety Fault | E-stop active | Reset safety circuit |

### ✅ Recommended Resolution Steps
1. **Acknowledge/Reset** the alarm from HMI
2. **Check** all emergency stops are released
3. **Verify** safety gates are closed properly
4. **Review** recent maintenance activities
5. **Restart** sequence from safe position

### 🔄 PLC Reset Procedure
1. Save current diagnostic data
2. Switch PLC to STOP mode
3. Wait 10 seconds
4. Switch back to RUN mode
5. Clear faults from HMI
6. Test in manual mode first

### 📋 Tools Required
- PLC programming laptop with software
- Ethernet cable for online diagnostics
- Multimeter for signal verification
- Spare I/O modules (if available)

### 📞 Escalation
If error persists after basic troubleshooting:
- Contact automation team
- Provide error screenshots
- Note any recent program changes

**Estimated Resolution Time**: 15-45 minutes

---
*Please share the specific error code for more targeted guidance.*`
  },
  {
    id: "conveyor",
    keywords: ["conveyor", "belt", "slipping", "tracking", "misalignment", "belt issue", "belt stopped", "belt torn"],
    title: "Conveyor Belt Issues",
    response: `## 🔍 Problem Identified: Conveyor Belt Issue

Conveyor problems can halt production. Let's get it running smoothly again.

### ⚠️ Safety First
- **CRITICAL**: Lock out conveyor before inspection
- Stay clear of pinch points and nip points
- Never reach under running conveyor
- Use proper guarding before restart

### 🔧 Step-by-Step Debugging

**Step 1: Visual Inspection**
- Check belt surface for damage, tears, or wear
- Look for material buildup on pulleys
- Inspect belt edges for fraying
- Check for foreign objects on belt

**Step 2: Belt Tracking Check**
- Observe belt movement at multiple points
- Belt should run centered on all pulleys
- Look for mistracking patterns (consistent or wandering)
- Check if belt runs off at specific locations

**Step 3: Tension Verification**
- Press belt between idlers (should deflect 2-3%)
- Check take-up mechanism adjustment
- Over-tension causes belt/bearing wear
- Under-tension causes slippage

**Step 4: Pulley Inspection**
- Check drive pulley lagging condition
- Look for pulley buildup or damage
- Verify pulley alignment (laser preferred)
- Inspect tail pulley bearing condition

**Step 5: Drive System Check**
- Verify motor operation
- Check gearbox oil level
- Inspect chain/belt drive condition
- Listen for unusual noises

### 💡 Root Cause Analysis
| Symptom | Likely Cause | Solution |
|---------|--------------|----------|
| Belt slipping | Low tension | Adjust take-up |
| Belt tracking left | Left side loose | Tighten left side |
| Belt tracking right | Right side loose | Tighten right side |
| Belt cupping | Edge wear | Replace belt |
| Squealing noise | Pulley buildup | Clean pulleys |

### ✅ Belt Tracking Adjustment Procedure
1. **Run belt empty** at slow speed
2. **Observe** tracking for 3 complete revolutions
3. **Adjust** idlers in direction belt needs to move
4. **Small adjustments only** (1/4 turn max)
5. **Wait** for 3 revolutions between adjustments
6. **Work from** tail to head pulley

### 📏 Tension Guidelines
- Rubber belt: 3-5% elongation
- Fabric belt: 1-2% elongation
- Use tension meter for accuracy

### 📋 Tools & Parts Required
- Conveyor belt tension gauge
- Laser alignment tool
- Belt scraper/cleaner
- Rubber lagging adhesive
- Spare idler rollers
- Belt splice kit (emergency)

### 🔄 Preventive Measures
- Daily: Visual belt inspection
- Weekly: Check belt tracking
- Monthly: Tension verification
- Quarterly: Pulley alignment check

**Estimated Resolution Time**: 30-90 minutes

---
*For belt replacement guidance or specific tracking issues, please provide more details about the conveyor type and belt material.*`
  },
  {
    id: "hydraulic",
    keywords: ["hydraulic", "pressure", "leak", "oil leak", "cylinder", "pump", "valve", "hydraulics"],
    title: "Hydraulic System Issues",
    response: `## 🔍 Problem Identified: Hydraulic System Issue

Hydraulic problems need careful diagnosis. Let's troubleshoot systematically.

### ⚠️ Safety First
- **DANGER**: Hydraulic systems operate at high pressure (up to 350 bar)
- Never search for leaks with bare hands
- Use cardboard or paper to detect leaks
- Relieve pressure before disconnecting any lines
- Wear safety glasses and protective clothing

### 🔧 Step-by-Step Debugging

**Step 1: Pressure Check**
- Check system pressure gauge reading
- Compare to normal operating pressure
- Look for pressure fluctuations
- Verify pressure relief valve setting

**Step 2: Fluid Level & Condition**
- Check reservoir oil level (should be between min/max)
- Inspect oil color (clear amber = good, milky = water, dark = degraded)
- Check oil temperature (normal: 40-60°C, max: 80°C)
- Look for foaming (indicates air in system)

**Step 3: Leak Detection**
- Inspect all fittings and connections
- Check cylinder seals for external leakage
- Look for oil stains under lines and valves
- Examine pump shaft seal area

**Step 4: Pump Operation**
- Listen for cavitation noise (high-pitched whine)
- Check pump flow rate vs. specification
- Verify pump rotation direction
- Inspect suction line for air leaks

**Step 5: Valve Function Test**
- Manually actuate directional valves
- Check for stuck spool conditions
- Verify solenoid operation (24VDC present?)
- Clean or replace filters

### 💡 Diagnostic Pressure Chart
| Symptom | Pressure Reading | Probable Cause |
|---------|------------------|----------------|
| No movement | 0 bar | Pump failure |
| Slow operation | Low | Worn pump/internal leak |
| Erratic movement | Fluctuating | Air in system |
| Overheating | High | Relief valve issue |
| Noise | Any | Cavitation/air |

### ✅ Common Fixes

**For Low Pressure:**
1. Check and top up fluid level
2. Clean/replace suction filter
3. Tighten all fittings
4. Check pump coupling

**For Leaks:**
1. Tighten fittings (do not overtighten)
2. Replace O-rings and seals
3. Check for damaged hoses
4. Replace damaged tubes

**For Overheating:**
1. Check cooler fan operation
2. Clean heat exchanger
3. Verify oil level (not overfilled)
4. Check relief valve setting

### 📋 Tools & Parts Required
- Hydraulic pressure gauge set
- Infrared thermometer
- Oil sample bottle
- Seal kit (common sizes)
- Hydraulic fluid (same grade)
- Lint-free rags
- Thread sealant tape (PTFE)

### 🛢️ Fluid Specifications
- Type: ISO VG 46 (typical)
- Change interval: 2000-4000 hours
- Filter: 10 micron nominal

**Estimated Resolution Time**: 45-120 minutes

---
*For cylinder rebuild or pump replacement procedures, please specify the equipment model.*`
  },
  {
    id: "sensor",
    keywords: ["sensor", "reading", "false", "proximity", "photoelectric", "encoder", "transducer", "switch", "detect"],
    title: "Sensor Malfunction",
    response: `## 🔍 Problem Identified: Sensor Malfunction

Sensor issues can cause production problems. Let's diagnose and fix this.

### ⚠️ Safety First
- Ensure machine is in safe state before testing
- Be aware of automatic restart possibilities
- Use proper LOTO when accessing sensors
- Test in manual mode when possible

### 🔧 Step-by-Step Debugging

**Step 1: Visual Inspection**
- Check sensor alignment to target
- Look for physical damage to sensor
- Verify mounting is secure
- Clean sensor face (dust, oil, debris)

**Step 2: Wiring Check**
- Verify cable connections are tight
- Look for damaged or pinched cables
- Check cable routing (away from power cables)
- Inspect connector pins for corrosion

**Step 3: Power Supply Verification**
- Measure voltage at sensor (typically 24VDC)
- Check for voltage drop under load
- Verify proper grounding
- Test with known good power supply

**Step 4: Signal Testing**
- Use multimeter to check output signal
- Verify signal LED indication matches actual state
- Test with known good target (metal for prox, etc.)
- Check PLC input status

**Step 5: Environmental Factors**
- Check ambient temperature (within sensor spec)
- Look for electrical interference sources
- Verify sensing distance is correct
- Check for reflective surfaces (photoelectric)

### 💡 Sensor Type Troubleshooting

| Sensor Type | Common Issues | Solution |
|-------------|---------------|----------|
| Proximity (Inductive) | Metal chips buildup | Clean sensing face |
| Proximity (Capacitive) | Moisture interference | Adjust sensitivity |
| Photoelectric | Lens dirty | Clean with soft cloth |
| Encoder | Coupling slip | Tighten/replace coupling |
| Temperature | Drift | Recalibrate or replace |
| Pressure | Zero shift | Re-zero or replace |

### 🔌 Wiring Configurations
**3-Wire Sensors:**
- Brown: +24VDC
- Blue: 0V/GND  
- Black: Output (PNP/NPN)

**4-Wire Sensors:**
- Brown: +24VDC
- Blue: 0V/GND
- Black: NO output
- White: NC output

### ✅ Calibration Procedure
1. Position target at correct sensing point
2. Turn adjustment pot fully CCW
3. Slowly turn CW until sensor activates
4. Turn additional 1/4 turn for margin
5. Test with target moving (not static)

### 📋 Tools Required
- Digital multimeter
- Sensor tester kit
- Spare sensors (common types)
- Cable ties and wire markers
- Electrical contact cleaner
- Lens cleaning cloth

### 🔄 Replacement Guidelines
When to replace:
- Visible physical damage
- Erratic operation after cleaning
- Output voltage out of specification
- LED indicator not functioning

**Estimated Resolution Time**: 15-45 minutes

---
*Please specify the sensor type and model for more specific guidance.*`
  },
  {
    id: "vibration",
    keywords: ["vibration", "noise", "shaking", "bearing", "imbalance", "loose", "rattling", "oscillation"],
    title: "Vibration/Noise Issues",
    response: `## 🔍 Problem Identified: Vibration/Noise Issue

Unusual vibration often indicates developing problems. Early diagnosis prevents failures.

### ⚠️ Safety First
- Keep hands away from rotating equipment
- Use vibration measuring tools, not touch
- Do not remove guards during operation
- Wear hearing protection in high-noise areas

### 🔧 Step-by-Step Debugging

**Step 1: Characterize the Vibration**
- When did it start? (sudden or gradual)
- Is it constant or intermittent?
- Does it change with speed?
- Any unusual noises accompanying it?

**Step 2: Frequency Analysis (if meter available)**
- 1x RPM = Imbalance/misalignment
- 2x RPM = Misalignment/looseness
- Higher frequencies = Bearing defects
- Random = Cavitation/turbulence

**Step 3: Bearing Inspection**
- Listen with stethoscope or screwdriver
- Check bearing temperature (IR thermometer)
- Look/feel for excessive play
- Check for proper lubrication

**Step 4: Alignment Check**
- Inspect coupling condition
- Look for offset or angular misalignment
- Check foundation bolts
- Verify soft foot condition

**Step 5: Balance Assessment**
- Look for missing balance weights
- Check for material buildup on rotating parts
- Inspect fan blades for damage
- Look for bent shafts

### 💡 Vibration Diagnosis Chart

| Vibration Pattern | Frequency | Likely Cause |
|-------------------|-----------|--------------|
| Smooth, sinusoidal | 1x RPM | Imbalance |
| Harsh, irregular | 2x RPM | Misalignment |
| High frequency hum | >5x RPM | Bearing wear |
| Random, cracking | Variable | Looseness |
| Pulsating | Related to flow | Cavitation |

### 📊 Acceptable Vibration Levels (mm/s RMS)
| Machine Type | Good | Acceptable | Unacceptable |
|--------------|------|------------|--------------|
| Small motors | <1.8 | 1.8-4.5 | >4.5 |
| Medium motors | <2.8 | 2.8-7.1 | >7.1 |
| Large machines | <4.5 | 4.5-11.2 | >11.2 |

### ✅ Recommended Actions

**For Imbalance:**
1. Clean rotating components
2. Check for missing parts
3. Professional balancing if needed

**For Misalignment:**
1. Loosen motor feet
2. Realign using dial indicators or laser
3. Tighten in proper sequence
4. Recheck alignment

**For Bearing Issues:**
1. Add proper lubricant
2. If noisy after lubrication → replace
3. Use correct bearing type
4. Check shaft fit

### 📋 Tools Required
- Vibration meter/analyzer
- Stethoscope (mechanics type)
- Infrared thermometer
- Dial indicators (for alignment)
- Bearing grease gun
- Torque wrench

### 🔄 Preventive Tips
- Monthly: Check vibration trends
- Quarterly: Alignment verification
- Based on hours: Bearing lubrication
- Annual: Professional vibration analysis

**Estimated Resolution Time**: 30-120 minutes

---
*For detailed bearing replacement procedures, please specify the machine type and bearing model.*`
  },
  {
    id: "shutdown",
    keywords: ["shutdown", "stopped", "emergency", "trip", "interlock", "e-stop", "estop", "not running", "won't run"],
    title: "Emergency Shutdown/Trip",
    response: `## 🔍 Problem Identified: Emergency Shutdown/Trip

An unexpected shutdown needs systematic investigation. Let's get you running safely.

### ⚠️ Safety First
- **DO NOT** bypass safety systems to restart
- Investigate root cause before reset
- Ensure area is clear before restart
- Follow restart procedures exactly
- Document the incident

### 🔧 Step-by-Step Debugging

**Step 1: Immediate Assessment**
- Check main HMI/panel for fault indication
- Note exact time of shutdown
- Identify which safety system activated
- Check if it was emergency stop or automatic trip

**Step 2: E-Stop System Check**
- Verify all E-stop buttons are released (pull/twist to reset)
- Check safety gate switches
- Inspect light curtain status
- Verify safety mat systems

**Step 3: Safety Interlock Verification**
- Check all guard door positions
- Verify safety key positions
- Inspect two-hand control buttons
- Check safety relay status (indicator lights)

**Step 4: Protection Device Check**
- Motor overload relays
- Circuit breakers
- Fuses
- Thermal protectors
- Pressure/temperature switches

**Step 5: Control System Check**
- Review PLC fault logs
- Check for communication errors
- Verify all inputs are in correct state
- Look for pending faults

### 💡 Common Trip Causes

| Trip Source | Indicator | Reset Location |
|-------------|-----------|----------------|
| E-Stop button | Red button depressed | At button location |
| Guard door | Door switch status | Close door properly |
| Overload relay | Trip flag visible | On relay itself |
| Motor thermal | Internal contact open | Auto-reset after cool |
| Light curtain | Status LED red | Clear obstruction |
| Pressure switch | Pressure low | Verify pressure OK |

### 🔄 Safe Restart Procedure

**Before Reset:**
1. ☐ Identify and document cause of trip
2. ☐ Verify root cause is corrected
3. ☐ Ensure area is clear of personnel
4. ☐ All guards and doors are closed
5. ☐ No tools or materials in hazard zones

**Reset Sequence:**
1. Reset all local E-stops
2. Reset safety relay at panel
3. Clear faults on HMI
4. Select MANUAL mode
5. Test safety system (E-stop test)
6. Jog each axis/motion slowly
7. Verify all motions correct
8. Switch to AUTO mode
9. Start with reduced speed

### ✅ Post-Restart Checks
- Monitor for any unusual behavior
- Verify all safety devices respond correctly
- Check cycle for proper sequence
- Confirm product quality is acceptable

### 📋 Required Documentation
- Time and date of incident
- Who discovered the trip
- Which safety device activated
- Root cause identified
- Corrective action taken
- Restart verification

### 📞 When to Escalate
- Safety system repeatedly trips
- Root cause cannot be identified
- Damage to equipment observed
- Unusual machine behavior after restart

**Estimated Resolution Time**: 15-60 minutes

---
*For specific machine restart procedures, please provide the machine name or model number.*`
  }
];

// Default response when no keyword match is found
export const defaultResponse = `## 👋 I'm Here to Help!

I understand you're experiencing an issue with your equipment. To provide the most accurate guidance, please describe your problem in more detail.

### 📝 Helpful Information to Include:
- **Machine/Equipment Name**: Which machine is affected?
- **Error Codes**: Any codes displayed on the HMI or panel?
- **Symptoms**: What exactly is happening (or not happening)?
- **When Started**: Did it start suddenly or gradually?
- **Recent Changes**: Any recent maintenance or modifications?

### 🔧 Common Issues I Can Help With:
- **Motor Problems** - not starting, overheating, tripping
- **PLC/Controller Errors** - fault codes, communication issues
- **Conveyor Issues** - belt slipping, tracking problems
- **Hydraulic Problems** - leaks, low pressure, slow operation
- **Sensor Faults** - false readings, no detection
- **Vibration/Noise** - unusual sounds, excessive vibration
- **Emergency Shutdowns** - trip investigation, reset procedures

### 💡 Quick Tips:
1. Always follow **LOTO (Lock-Out/Tag-Out)** before inspection
2. Note all **error codes** before clearing them
3. Check the **obvious things first** (power, connections, guards)
4. When in doubt, **ask for help** from senior engineers

---
*Please provide more details about your issue, and I'll give you step-by-step guidance to resolve it.*`;

// Welcome message for new chat
export const welcomeMessage = `## 🏭 Welcome to CEAT Maintenance Assistant

I'm your AI-powered troubleshooting companion, designed to help you diagnose and fix machine issues quickly and safely.

### 🎯 How I Can Help You:
- **Diagnose** equipment problems based on your descriptions
- **Provide** step-by-step troubleshooting procedures
- **Suggest** root causes and recommended fixes
- **Guide** you through safety protocols

### 💬 How to Get Started:
Simply describe the problem you're facing. The more details you provide, the better I can assist you.

**Example queries:**
- *"The motor on Line 3 is not starting and shows E-101 error"*
- *"Conveyor belt is slipping and making squealing noise"*
- *"Hydraulic press is moving slowly and making strange sounds"*
- *"PLC showing fault code, machine stopped"*

---
*Type your machine problem below and I'll help you troubleshoot it!*`;

// Function to find matching response based on user input
export function findResponse(userInput: string): string {
  const input = userInput.toLowerCase();
  
  for (const response of staticResponses) {
    for (const keyword of response.keywords) {
      if (input.includes(keyword.toLowerCase())) {
        return response.response;
      }
    }
  }
  
  return defaultResponse;
}

// Suggestion chips for quick access
export const suggestionChips = [
  { label: "Motor Issues", query: "motor not starting" },
  { label: "PLC Error", query: "PLC showing error code" },
  { label: "Conveyor Problem", query: "conveyor belt slipping" },
  { label: "Hydraulic Leak", query: "hydraulic system leaking" },
  { label: "Sensor Fault", query: "sensor giving false readings" },
  { label: "Vibration", query: "unusual vibration detected" },
  { label: "Overheating", query: "equipment overheating" },
  { label: "Emergency Trip", query: "emergency shutdown activated" },
];
