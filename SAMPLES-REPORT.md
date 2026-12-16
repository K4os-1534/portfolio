# Portfolio samples

| Where       | Sample                                                                                                                                                                                                               | How to replace it                                                                                 |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Profile     | The sample seed includes the provided alias, student tagline, biography, motivation and broad location as editable profile copy.                                                                                     | Review the Profile fields, clear the sample flag on the approved record and publish it.           |
| Home        | CPTS, the CTF event total and the tool total can include sample records. Counts prefer published owner records. When a category has only fixtures, the chip shows their count with a Sample label.                   | Publish owner records in Certificates, CTF Events and Tools.                                      |
| Work        | Field Index and Contact Sheet are tool prototypes. Paper Trail is a sample project. Asset mapping and Reading event logs are example skill entries.                                                                  | Use the Tools, Campaigns and Skills admin screens to add verified records and remove the samples. |
| Credentials | Field Notes CTF demonstrates a CTF record. The bundled CPTS display uses the owner's credential name with no credential-specific verification URL or certificate image.                                              | Add the verified credential record and approved image and link through the Certificates screen.   |
| Writeups    | **Cap** points to the owner's existing Jekyll article. The description, tag, motif and order are example catalog copy. The isolated database seed also demonstrates a project-to-card relationship with this sample. | Edit or replace the card through Writeups in the admin, and review project links.                 |
| Links       | The seeded GitHub row demonstrates the Links editor using the owner’s existing public GitHub destination.                                                                                                            | Review and publish the owner’s handles and Contact preference.                                    |
| CV          | The bundled sample PDF contains alias-only example content.                                                                                                                                                          | Upload and publish an approved CV in the admin.                                                   |

The sample preview and the database seed share fixtures from `lib/content/`.
The prior article bodies and timeline fixtures are retained in the R0 archive.

Select **Sample records** in an admin editor to find its flagged content.
**Hide all samples** on the dashboard unpublishes flagged database records in
one action. Hidden records remain available as drafts in their editors. The
bundled sample preview and sample PDF are managed through their own configuration.

`SHOW_SAMPLE_BADGES=0` hides the public content badges while keeping the same
visible records. The separate **Sample PDF** label remains on the bundled CV.
Contact falls back to the known GitHub profile when a published owner email is
pending. There is no sample email address in the runtime seed.
