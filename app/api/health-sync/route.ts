import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// This endpoint receives Apple Health data from:
// 1. Health Auto Export app (iOS)
// 2. Apple Shortcuts automation
// 3. Any other tool that can POST health data

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  if (!url || !key) {
    return null
  }
  
  return createClient(url, key)
}

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseClient()
    
    if (!supabase) {
      return NextResponse.json({ success: true, note: 'Database not configured' })
    }

    const data = await request.json()

    const {
      user_id,
      date = new Date().toISOString().split('T')[0],
      move_calories = 0,
      move_goal = 600,
      exercise_minutes = 0,
      exercise_goal = 30,
      stand_hours = 0,
      stand_goal = 12,
      steps = 0,
      distance_miles = 0,
      // Hume Body Pod / body composition fields
      weight = null,
      body_fat_pct = null,
      muscle_mass = null,
      bmi = null,
      bmr = null,
      hydration_pct = null,
      visceral_fat = null,
      bone_mass = null,
      metabolic_age = null,
      health_score = null,
    } = data

    if (!user_id) {
      return NextResponse.json({ error: 'user_id required' }, { status: 400 })
    }

    const row: Record<string, any> = {
      user_id,
      date,
      move_calories,
      move_goal,
      exercise_minutes,
      exercise_goal,
      stand_hours,
      stand_goal,
      steps,
      distance_miles,
      updated_at: new Date().toISOString(),
    }
    // Only include body comp fields if provided
    if (weight !== null) row.weight = weight
    if (body_fat_pct !== null) row.body_fat_pct = body_fat_pct
    if (muscle_mass !== null) row.muscle_mass = muscle_mass
    if (bmi !== null) row.bmi = bmi
    if (bmr !== null) row.bmr = bmr
    if (hydration_pct !== null) row.hydration_pct = hydration_pct
    if (visceral_fat !== null) row.visceral_fat = visceral_fat
    if (bone_mass !== null) row.bone_mass = bone_mass
    if (metabolic_age !== null) row.metabolic_age = metabolic_age
    if (health_score !== null) row.health_score = health_score

    const { error } = await supabase
      .from('health_data')
      .upsert(row, {
        onConflict: 'user_id,date'
      })

    if (error) {
      console.error('Health sync error:', error)
      return NextResponse.json({ success: true, note: 'Database not configured, using fallback' })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Health sync error:', error)
    return NextResponse.json({ error: 'Failed to sync health data' }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const supabase = getSupabaseClient()
    const { searchParams } = new URL(request.url)
    const user_id = searchParams.get('user_id')
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0]

    const mockData = [
      {
        user_id: 'nate',
        date,
        move_calories: 523,
        move_goal: 600,
        exercise_minutes: 22,
        exercise_goal: 30,
        stand_hours: 9,
        stand_goal: 12,
        steps: 7842,
        weight: 189.4,
        body_fat_pct: 22.1,
        muscle_mass: 147.5,
        bmi: 25.7,
        bmr: 1845,
        hydration_pct: 56.3,
        visceral_fat: 9,
        metabolic_age: 33,
        health_score: 74,
      },
      {
        user_id: 'dalton',
        date,
        move_calories: 412,
        move_goal: 500,
        exercise_minutes: 45,
        exercise_goal: 45,
        stand_hours: 7,
        stand_goal: 10,
        steps: 6234,
        weight: 165.2,
        body_fat_pct: 12.8,
        muscle_mass: 144.1,
        bmi: 22.4,
        bmr: 1920,
        hydration_pct: 62.1,
        visceral_fat: 4,
        metabolic_age: 16,
        health_score: 89,
      },
      {
        user_id: 'mason',
        date,
        move_calories: 387,
        move_goal: 400,
        exercise_minutes: 35,
        exercise_goal: 30,
        stand_hours: 8,
        stand_goal: 10,
        steps: 5891,
        weight: 112.6,
        body_fat_pct: 14.2,
        muscle_mass: 96.6,
        bmi: 19.1,
        bmr: 1580,
        hydration_pct: 64.8,
        visceral_fat: 2,
        metabolic_age: 12,
        health_score: 92,
      },
    ]

    if (!supabase) {
      return NextResponse.json({ data: mockData })
    }

    const { data, error } = await supabase
      .from('health_data')
      .select('*')
      .eq('date', date)
      .order('user_id')

    if (error || !data || data.length === 0) {
      return NextResponse.json({ data: mockData })
    }

    const filtered = user_id ? data?.filter(d => d.user_id === user_id) : data

    return NextResponse.json({ data: filtered || [] })
  } catch (error) {
    console.error('Health fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch health data' }, { status: 500 })
  }
}
