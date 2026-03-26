// app/api/logs/error/route.ts
import { createClientServer } from '../../../../lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClientServer()
    const { data: { session } } = await supabase.auth.getSession()
    
    const body = await request.json()
    
    await prisma.errorLog.create({
      data: {
        userId: session?.user?.id,
        errorType: body.errorType,
        severity: body.severity,
        message: body.message,
        stackTrace: body.stackTrace,
        context: body.context,
        url: body.url,
        userAgent: body.userAgent,
        browser: body.browser,
        os: body.os,
      },
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error logging error:', error)
    return NextResponse.json(
      { error: 'Failed to log error' },
      { status: 500 }
    )
  }
}
