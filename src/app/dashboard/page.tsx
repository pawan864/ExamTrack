import dbConnect from '@/lib/mongodb'
import Exam from '@/models/Exam'
import { getSession } from '@/lib/auth'
import User from '@/models/User'
import DashboardView from '@/components/DashboardView'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
    await dbConnect();
    
    const session = await getSession();
    const finalUserId = session?.userId;
    let userName = 'User';
    let userImage = '';
    let userPhone = '';

    if (finalUserId) {
      const mongoUser: any = await User.findById(finalUserId).lean();
      if (mongoUser) {
        userName = mongoUser.name || 'User';
        userImage = mongoUser.profilePhoto || '';
        userPhone = mongoUser.mobile || mongoUser.email || 'No Contact Added';
      }
    }
    
    if (!finalUserId) {
      return redirect('/'); // redirect to landing page if not logged in
    }
  
    // Fetch stats
    const preparingCount = await Exam.countDocuments({ userId: finalUserId, status: 'PREPARING' })
    const upcomingCount = await Exam.countDocuments({ userId: finalUserId, status: 'UPCOMING' })
    const appearedCount = await Exam.countDocuments({ userId: finalUserId, status: 'APPEARED' })
    const passedCount = await Exam.countDocuments({ userId: finalUserId, status: 'PASSED' })
  
    // Fetch upcoming exams
    const upcomingExams = await Exam.find({ userId: finalUserId, status: { $in: ['UPCOMING', 'PREPARING'] } })
      .sort({ examDate: 1 })
      .limit(5)
      .lean()
  
    // Calculate real progress data
    const progressData = upcomingExams.map(exam => {
      // @ts-ignore
      const totalTopics = exam.subjects?.reduce((acc, sub) => acc + (sub.topics?.length || 0), 0) || 0
      // @ts-ignore
      const completedTopics = exam.subjects?.reduce((acc, sub) => acc + (sub.topics?.filter(t => t.isCompleted)?.length || 0), 0) || 0
      const percent = totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100)
      
      return {
        id: exam._id.toString(),
        name: exam.name,
        percent,
      }
    })
  
    // Serialize upcomingExams
    const serializedExams = upcomingExams.map(e => ({
      ...e,
      _id: e._id.toString(),
      userId: e.userId.toString(),
      examDate: e.examDate ? e.examDate.toISOString() : null,
      applicationDeadline: e.applicationDeadline ? e.applicationDeadline.toISOString() : null,
      admitCardDate: e.admitCardDate ? e.admitCardDate.toISOString() : null,
      createdAt: e.createdAt ? e.createdAt.toISOString() : null,
      updatedAt: e.updatedAt ? e.updatedAt.toISOString() : null,
    }))
  
    // Fetch announcements
    let studentSection = null;
    if (finalUserId) {
      const studentData = await User.findById(finalUserId).lean();
      studentSection = studentData?.section;
    }
    
    // @ts-ignore
    const Announcement = (await import('@/models/Announcement')).default;
    const announcementsQuery: any = {
      $or: [
        { targetAudience: 'all' },
        { targetAudience: 'students' }
      ]
    };
    if (studentSection) {
      announcementsQuery.$or.push({ targetAudience: 'section', section: studentSection });
    }
    
    const rawAnnouncements = await Announcement.find(announcementsQuery)
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();
      
    const announcements = rawAnnouncements.map((a: any) => ({
      ...a,
      _id: a._id.toString(),
      createdBy: a.createdBy.toString(),
      facultyId: a.facultyId ? a.facultyId.toString() : null,
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt.toISOString(),
    }));

    return (
      <DashboardView 
        preparingCount={preparingCount}
        upcomingCount={upcomingCount}
        appearedCount={appearedCount}
        passedCount={passedCount}
        upcomingExams={serializedExams}
        progressData={progressData}
        userName={userName}
        userImage={userImage}
        userPhone={userPhone}
        announcements={announcements}
      />
    )
}

