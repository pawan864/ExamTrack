import { NextResponse } from 'next/server';
import { createFacultyCredentials } from '@/app/admin/faculty-onboarding/actions';

export async function GET() {
  const formData = new FormData();
  formData.append('name', 'Test Faculty API 2');
  formData.append('mobile', Math.random().toString());
  
  try {
    const result = await createFacultyCredentials(null, formData);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message });
  }
}
