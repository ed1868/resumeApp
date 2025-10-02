import React, { useState, useRef } from 'react';
import './App.css';
import { resumeData, addJob, deleteJob } from './resumeData';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, WidthType, Table, TableRow, TableCell, BorderStyle } from 'docx';
import { saveAs } from 'file-saver';

function App() {
  const [showAdmin, setShowAdmin] = useState(false);
  const [newJob, setNewJob] = useState({
    startDate: '',
    endDate: '',
    position: '',
    company: '',
    description: '',
    achievements: [''],
    technologies: ['']
  });
  const [data, setData] = useState(resumeData);
  const resumeRef = useRef();

  const handleAddJob = () => {
    const jobToAdd = {
      ...newJob,
      achievements: newJob.achievements.filter(a => a.trim() !== ''),
      technologies: newJob.technologies.filter(t => t.trim() !== '')
    };
    addJob(jobToAdd);
    setData({ ...resumeData });
    setNewJob({
      startDate: '',
      endDate: '',
      position: '',
      company: '',
      description: '',
      achievements: [''],
      technologies: ['']
    });
  };

  const handleDeleteJob = (jobId) => {
    deleteJob(jobId);
    setData({ ...resumeData });
  };

  const updateAchievement = (index, value) => {
    const newAchievements = [...newJob.achievements];
    newAchievements[index] = value;
    setNewJob({ ...newJob, achievements: newAchievements });
  };

  const addAchievement = () => {
    setNewJob({ ...newJob, achievements: [...newJob.achievements, ''] });
  };

  const updateTechnology = (index, value) => {
    const newTechnologies = [...newJob.technologies];
    newTechnologies[index] = value;
    setNewJob({ ...newJob, technologies: newTechnologies });
  };

  const addTechnology = () => {
    setNewJob({ ...newJob, technologies: [...newJob.technologies, ''] });
  };

  const exportToPDF = async () => {
    const element = resumeRef.current;

    // Hide admin controls during PDF export
    const adminPanel = document.querySelector('.admin-panel');
    const deleteButtons = document.querySelectorAll('.delete-job');

    if (adminPanel) adminPanel.style.display = 'none';
    deleteButtons.forEach(btn => btn.style.display = 'none');

    // Apply PDF-specific smaller font styles
    const style = document.createElement('style');
    style.id = 'pdf-export-styles';
    style.innerHTML = `
      .resume-container * {
        font-size: 85% !important;
        line-height: 1.3 !important;
      }
      .header-title {
        font-size: 2.2rem !important;
      }
      .header-subtitle {
        font-size: 1.1rem !important;
      }
      .section-title {
        font-size: 1rem !important;
      }
      .job-title {
        font-size: 1rem !important;
      }
      .job-company {
        font-size: 0.9rem !important;
      }
      .job-dates {
        font-size: 0.8rem !important;
      }
      .job-description {
        font-size: 0.8rem !important;
      }
      .job-achievements li {
        font-size: 0.8rem !important;
      }
      .tech-tag {
        font-size: 0.7rem !important;
        padding: 2px 6px !important;
      }
      .skill-tag {
        font-size: 0.7rem !important;
        padding: 2px 6px !important;
      }
      .contact-info li {
        font-size: 0.8rem !important;
      }
      .about-text {
        font-size: 0.8rem !important;
      }
      .education-date, .education-school, .education-degree {
        font-size: 0.8rem !important;
      }
      .languages-list li {
        font-size: 0.8rem !important;
      }
    `;
    document.head.appendChild(style);

    // Wait for styles to apply
    await new Promise(resolve => setTimeout(resolve, 200));

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');

    const pdfWidth = 210; // A4 width in mm
    const pdfHeight = 297; // A4 height in mm
    const imgWidth = pdfWidth; // Use full PDF width
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    // Add first page - full width, no margins
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;

    // Add subsequent pages if needed
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    // Remove PDF-specific styles
    const pdfStyles = document.getElementById('pdf-export-styles');
    if (pdfStyles) {
      pdfStyles.remove();
    }

    // Restore admin controls
    if (adminPanel) adminPanel.style.display = '';
    deleteButtons.forEach(btn => btn.style.display = '');

    pdf.save('Eddie_Ruiz_Resume.pdf');
  };

  const exportToWord = async () => {
    const doc = new Document({
      sections: [{
        properties: {
          page: {
            margin: {
              top: 360,
              right: 720,
              bottom: 720,
              left: 720,
            },
          },
        },
        children: [
          // Header with dark background effect (simulated with borders and shading)
          new Table({
            width: {
              size: 100,
              type: WidthType.PERCENTAGE,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: data.personalInfo.initials,
                            bold: true,
                            size: 32,
                            color: "FFFFFF",
                          }),
                        ],
                        alignment: AlignmentType.CENTER,
                      }),
                    ],
                    width: { size: 15, type: WidthType.PERCENTAGE },
                    shading: { fill: "1c1e21" },
                    margins: { top: 300, bottom: 300, left: 100, right: 100 },
                  }),
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: data.personalInfo.name,
                            bold: true,
                            size: 36,
                            color: "FFFFFF",
                          }),
                        ],
                        alignment: AlignmentType.RIGHT,
                        spacing: { after: 100 },
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: data.personalInfo.title,
                            size: 24,
                            color: "FFFFFF",
                          }),
                        ],
                        alignment: AlignmentType.RIGHT,
                      }),
                    ],
                    width: { size: 85, type: WidthType.PERCENTAGE },
                    shading: { fill: "1c1e21" },
                    margins: { top: 300, bottom: 300, left: 100, right: 300 },
                  }),
                ],
              }),
            ],
            borders: {
              top: { style: BorderStyle.NONE },
              bottom: { style: BorderStyle.NONE },
              left: { style: BorderStyle.NONE },
              right: { style: BorderStyle.NONE },
            },
          }),

          // Main content in two-column layout
          new Table({
            width: {
              size: 100,
              type: WidthType.PERCENTAGE,
            },
            rows: [
              new TableRow({
                children: [
                  // Sidebar (left column)
                  new TableCell({
                    children: [
                      // Contact Me
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: "CONTACT ME",
                            bold: true,
                            size: 20,
                            color: "1877f2",
                          }),
                        ],
                        spacing: { after: 200 },
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: data.personalInfo.phone,
                            size: 18,
                          }),
                        ],
                        spacing: { after: 100 },
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: data.personalInfo.email,
                            size: 18,
                          }),
                        ],
                        spacing: { after: 100 },
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: data.personalInfo.github,
                            size: 18,
                          }),
                        ],
                        spacing: { after: 100 },
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: data.personalInfo.huggingface,
                            size: 18,
                          }),
                        ],
                        spacing: { after: 100 },
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: data.personalInfo.linkedin,
                            size: 18,
                          }),
                        ],
                        spacing: { after: 100 },
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: data.personalInfo.location,
                            size: 18,
                          }),
                        ],
                        spacing: { after: 300 },
                      }),

                      // Education
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: "EDUCATION",
                            bold: true,
                            size: 20,
                            color: "1877f2",
                          }),
                        ],
                        spacing: { after: 200 },
                      }),
                      ...data.education.map(edu => [
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: edu.date,
                              size: 16,
                              color: "1877f2",
                            }),
                          ],
                          spacing: { after: 50 },
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: edu.school,
                              bold: true,
                              size: 18,
                            }),
                          ],
                          spacing: { after: 50 },
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: edu.degree,
                              size: 16,
                            }),
                          ],
                          spacing: { after: 200 },
                        }),
                      ]).flat(),

                      // Languages
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: "LANGUAGES",
                            bold: true,
                            size: 20,
                            color: "1877f2",
                          }),
                        ],
                        spacing: { after: 200 },
                      }),
                      ...data.languages.map(lang =>
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: lang,
                              size: 18,
                            }),
                          ],
                          spacing: { after: 100 },
                        })
                      ),

                      // Skills section
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: "SKILLS",
                            bold: true,
                            size: 20,
                            color: "1877f2",
                          }),
                        ],
                        spacing: { before: 200, after: 200 },
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: data.skills.join(" • "),
                            size: 16,
                          }),
                        ],
                      }),
                    ],
                    width: { size: 35, type: WidthType.PERCENTAGE },
                    shading: { fill: "f8f9fa" },
                    margins: { top: 300, bottom: 300, left: 300, right: 200 },
                  }),

                  // Main content (right column)
                  new TableCell({
                    children: [
                      // About Me
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: "ABOUT ME",
                            bold: true,
                            size: 22,
                            color: "1877f2",
                          }),
                        ],
                        spacing: { after: 200 },
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: data.about,
                            size: 18,
                          }),
                        ],
                        spacing: { after: 400 },
                      }),

                      // Work Experience
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: "WORK EXPERIENCE",
                            bold: true,
                            size: 22,
                            color: "1877f2",
                          }),
                        ],
                        spacing: { after: 200 },
                      }),

                      // Add each job
                      ...data.workExperience.map(job => [
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: job.position,
                              bold: true,
                              size: 20,
                            }),
                          ],
                          spacing: { after: 50 },
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: job.company,
                              size: 18,
                              color: "1877f2",
                            }),
                          ],
                          spacing: { after: 50 },
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: `${job.startDate} - ${job.endDate}`,
                              size: 16,
                              color: "666666",
                            }),
                          ],
                          spacing: { after: 100 },
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: job.description,
                              size: 18,
                            }),
                          ],
                          spacing: { after: 100 },
                        }),
                        ...(job.achievements || []).map(achievement =>
                          new Paragraph({
                            children: [
                              new TextRun({
                                text: `• ${achievement}`,
                                size: 16,
                              }),
                            ],
                            spacing: { after: 50 },
                            indent: { left: 360 },
                          })
                        ),
                        ...(job.technologies && job.technologies.length > 0 ? [
                          new Paragraph({
                            children: [
                              new TextRun({
                                text: job.technologies.join(" • "),
                                size: 14,
                                color: "1877f2",
                              }),
                            ],
                            spacing: { after: 300 },
                            indent: { left: 360 },
                          })
                        ] : [
                          new Paragraph({
                            children: [new TextRun({ text: "" })],
                            spacing: { after: 300 },
                          })
                        ]),
                      ]).flat(),
                    ],
                    width: { size: 65, type: WidthType.PERCENTAGE },
                    margins: { top: 300, bottom: 300, left: 200, right: 300 },
                  }),
                ],
              }),
            ],
            borders: {
              top: { style: BorderStyle.NONE },
              bottom: { style: BorderStyle.NONE },
              left: { style: BorderStyle.NONE },
              right: { style: BorderStyle.NONE },
              insideHorizontal: { style: BorderStyle.NONE },
              insideVertical: { style: BorderStyle.NONE },
            },
          }),
        ],
      }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, "Eddie_Ruiz_Resume.docx");
  };

  return (
    <>
      {/* Admin Panel */}
      <div className="admin-panel">
        <button
          className="admin-toggle"
          onClick={() => setShowAdmin(!showAdmin)}
        >
          {showAdmin ? 'Hide Admin' : 'Show Admin'}
        </button>

        <div className={`admin-content ${showAdmin ? 'open' : ''}`}>
          <div className="export-buttons">
            <button onClick={exportToPDF} className="export-pdf-btn">
              Export to PDF
            </button>
            <button onClick={exportToWord} className="export-word-btn">
              Export to Word
            </button>
          </div>
          <h3>Add New Job</h3>
          <div className="admin-form">
            <input
              type="text"
              placeholder="Start Date"
              value={newJob.startDate}
              onChange={(e) => setNewJob({ ...newJob, startDate: e.target.value })}
            />
            <input
              type="text"
              placeholder="End Date"
              value={newJob.endDate}
              onChange={(e) => setNewJob({ ...newJob, endDate: e.target.value })}
            />
            <input
              type="text"
              placeholder="Position"
              value={newJob.position}
              onChange={(e) => setNewJob({ ...newJob, position: e.target.value })}
            />
            <input
              type="text"
              placeholder="Company"
              value={newJob.company}
              onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
            />
            <textarea
              placeholder="Description"
              value={newJob.description}
              onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
            />

            <div>
              <strong>Achievements:</strong>
              {newJob.achievements.map((achievement, index) => (
                <input
                  key={index}
                  type="text"
                  placeholder={`Achievement ${index + 1}`}
                  value={achievement}
                  onChange={(e) => updateAchievement(index, e.target.value)}
                />
              ))}
              <button type="button" onClick={addAchievement}>+ Achievement</button>
            </div>

            <div>
              <strong>Technologies:</strong>
              {newJob.technologies.map((tech, index) => (
                <input
                  key={index}
                  type="text"
                  placeholder={`Technology ${index + 1}`}
                  value={tech}
                  onChange={(e) => updateTechnology(index, e.target.value)}
                />
              ))}
              <button type="button" onClick={addTechnology}>+ Technology</button>
            </div>

            <button onClick={handleAddJob}>Add Job</button>
          </div>
        </div>
      </div>

      <div ref={resumeRef} className="resume-container">
        {/* Header */}
        <header className="header">
          <div className="header-logo">
            <div className="logo-content">
              <div className="logo-initials">{data.personalInfo.initials}</div>
              <div className="logo-divider"></div>
            </div>
          </div>
        <div className="header-content">
          <h1 className="header-title">{data.personalInfo.name}</h1>
          <p className="header-subtitle">{data.personalInfo.title}</p>
        </div>
      </header>

      {/* Main Content */}
      <div className="main-content">
        {/* Sidebar */}
        <aside className="sidebar">
          <section className="sidebar-section">
            <h2 className="section-title">Contact Me</h2>
            <ul className="contact-info">
              <li className="phone">{data.personalInfo.phone}</li>
              <li className="email">{data.personalInfo.email}</li>
              <li className="github">{data.personalInfo.github}</li>
              <li className="huggingface">{data.personalInfo.huggingface}</li>
              <li className="linkedin">{data.personalInfo.linkedin}</li>
              <li className="location">{data.personalInfo.location}</li>
            </ul>
          </section>

          <section className="sidebar-section">
            <h2 className="section-title">Education</h2>
            {data.education.map((edu, index) => (
              <div key={index} className="education-item">
                <div className="education-date">{edu.date}</div>
                <div className="education-school">{edu.school}</div>
                <div className="education-degree">{edu.degree}</div>
              </div>
            ))}
          </section>

          <section className="sidebar-section">
            <h2 className="section-title">Languages</h2>
            <ul className="languages-list">
              {data.languages.map((lang, index) => (
                <li key={index}>{lang}</li>
              ))}
            </ul>
          </section>

          <section className="sidebar-section">
            <h2 className="section-title">Skills</h2>
            <div className="skills-grid">
              {data.skills.map((skill, index) => (
                <span key={index} className="skill-tag">{skill}</span>
              ))}
            </div>
          </section>
        </aside>

        {/* Content Area */}
        <main className="content-area">
          <section className="content-section">
            <h2 className="section-title">About Me</h2>
            <p className="about-text">{data.about}</p>
          </section>

          <section className="content-section">
            <h2 className="section-title">Work Experience</h2>
            <div className="work-experience">
              {data.workExperience.map((job) => (
                <article key={job.id} className="job-item">
                  <div className="job-controls">
                    <button
                      className="delete-job"
                      onClick={() => handleDeleteJob(job.id)}
                    >
                      Delete
                    </button>
                  </div>

                  <div className="job-header">
                    <div className="job-title-company">
                      <div className="job-company-header">
                        {job.companyIcon && (
                          <img
                            src={job.companyIcon}
                            alt={`${job.company} logo`}
                            className="company-icon"
                            onError={(e) => {e.target.style.display = 'none'}}
                          />
                        )}
                        <div>
                          <h3 className="job-title">{job.position}</h3>
                          <h4 className="job-company">{job.company}</h4>
                        </div>
                      </div>
                    </div>
                    <div className="job-dates">
                      {job.startDate} - {job.endDate}
                    </div>
                  </div>

                  <p className="job-description">{job.description}</p>

                  {job.achievements && job.achievements.length > 0 && (
                    <ul className="job-achievements">
                      {job.achievements.map((achievement, index) => (
                        <li key={index}>{achievement}</li>
                      ))}
                    </ul>
                  )}

                  {job.technologies && job.technologies.length > 0 && (
                    <div className="job-technologies">
                      {job.technologies.map((tech, index) => (
                        <span key={index} className="tech-tag">{tech}</span>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
    </>
  );
}

export default App;
